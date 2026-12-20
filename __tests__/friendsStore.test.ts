/**
 * friendsStore 회귀 테스트 — 조회 헬퍼와 실패 시 상태 유지
 */
const mockGetFriendList = jest.fn();
const mockGetFriendProfile = jest.fn();
const mockDeleteFriend = jest.fn();
const mockPostBlockFriend = jest.fn();
const mockToast = jest.fn();
const mockChatStore = {selectedChatRoom: null as any, clearSelectedChatRoom: jest.fn()};
jest.mock('@/stores/toastStore', () => ({showToast: (...a: any[]) => mockToast(...a)}));
jest.mock('@/stores/chatStore', () => ({chatStore: mockChatStore}));

jest.mock('@/apis', () => ({
  getFriendList: (...a: any[]) => mockGetFriendList(...a),
  getFriendProfile: (...a: any[]) => mockGetFriendProfile(...a),
  deleteFriend: (...a: any[]) => mockDeleteFriend(...a),
  postBlockFriend: (...a: any[]) => mockPostBlockFriend(...a),
}));

import {friendsStore} from '../src/stores/friendsStore';

const FRIENDS = [
  {id: 1, lastName: '김', firstName: '지수', imageUrl: 'https://cdn/1.jpg'},
  {id: 2, lastName: '박', firstName: '민재', imageUrl: undefined},
];

beforeEach(() => {
  jest.clearAllMocks();
  friendsStore.friendList = [];
  friendsStore.friendCount = 0;
});

describe('친구 목록 조회', () => {
  it('목록과 수를 담는다', async () => {
    mockGetFriendList.mockResolvedValue({friendList: FRIENDS, friendCount: 2});

    await friendsStore.fetchFriendList();

    expect(friendsStore.friendList).toHaveLength(2);
    expect(friendsStore.friendCount).toBe(2);
  });

  it('서버가 필드를 빼먹어도 빈 목록으로 받는다', async () => {
    mockGetFriendList.mockResolvedValue({});

    await friendsStore.fetchFriendList();

    expect(friendsStore.friendList).toEqual([]);
    expect(friendsStore.friendCount).toBe(0);
  });

  it('실패해도 터지지 않고 기존 목록을 유지한다', async () => {
    mockGetFriendList.mockResolvedValueOnce({friendList: FRIENDS, friendCount: 2});
    await friendsStore.fetchFriendList();

    mockGetFriendList.mockRejectedValueOnce(new Error('500'));
    await friendsStore.fetchFriendList();

    expect(friendsStore.friendList).toHaveLength(2);
  });
});

describe('조회 헬퍼', () => {
  beforeEach(async () => {
    mockGetFriendList.mockResolvedValue({friendList: FRIENDS, friendCount: 2});
    await friendsStore.fetchFriendList();
  });

  it('id로 친구를 찾는다', () => {
    expect(friendsStore.getFriend(1)?.firstName).toBe('지수');
    expect(friendsStore.getFriend(999)).toBeUndefined();
  });

  it('이름은 성+이름을 붙여 준다', () => {
    expect(friendsStore.getFriendName(1)).toBe('김지수');
  });

  it('모르는 사람은 "사용자"로 떨어진다 (채팅 토스트가 빈 이름이 되지 않도록)', () => {
    expect(friendsStore.getFriendName(999)).toBe('사용자');
  });

  it('프로필 이미지가 없으면 undefined를 준다', () => {
    expect(friendsStore.getFriendImage(1)).toBe('https://cdn/1.jpg');
    expect(friendsStore.getFriendImage(2)).toBeUndefined();
    expect(friendsStore.getFriendImage(999)).toBeUndefined();
  });
});

describe('친구 삭제', () => {
  beforeEach(async () => {
    mockGetFriendList.mockResolvedValue({friendList: FRIENDS, friendCount: 2});
    await friendsStore.fetchFriendList();
  });

  it('목록에서 빼고 수를 다시 센다', async () => {
    mockDeleteFriend.mockResolvedValue({});

    await friendsStore.deleteFriend(1);

    expect(friendsStore.friendList.map(f => f.id)).toEqual([2]);
    expect(friendsStore.friendCount).toBe(1);
  });

  it('실패하면 목록을 건드리지 않는다', async () => {
    mockDeleteFriend.mockRejectedValue(new Error('500'));

    await friendsStore.deleteFriend(1);

    expect(friendsStore.friendList).toHaveLength(2);
  });
});

describe('친구 프로필 조회', () => {
  it('userInfo / userProfile을 갈아끼운다', async () => {
    mockGetFriendProfile.mockResolvedValue({
      userInfo: {firstName: '지수', lastName: '김', email: 'a@b.c', phoneNumber: '', birthday: ''},
      userProfile: {profileMessage: '안녕', profileImageUrl: 'u', profileLink: ''},
    });

    await friendsStore.fetchFriendProfile(1);

    expect(friendsStore.userInfo.firstName).toBe('지수');
    expect(friendsStore.userProfile.profileMessage).toBe('안녕');
  });

  it('응답에 필드가 없으면 기존 값을 지우지 않는다', async () => {
    mockGetFriendProfile.mockResolvedValueOnce({
      userInfo: {firstName: '지수', lastName: '김', email: '', phoneNumber: '', birthday: ''},
      userProfile: {profileMessage: '안녕', profileImageUrl: '', profileLink: ''},
    });
    await friendsStore.fetchFriendProfile(1);

    mockGetFriendProfile.mockResolvedValueOnce({});
    await friendsStore.fetchFriendProfile(1);

    expect(friendsStore.userInfo.firstName).toBe('지수');
    expect(friendsStore.userProfile.profileMessage).toBe('안녕');
  });
});

describe('친구 차단', () => {
  beforeEach(() => {
    friendsStore.friendList = [...FRIENDS] as any;
    friendsStore.friendCount = 2;
    mockChatStore.selectedChatRoom = null;
  });

  it('성공하면 목록에서 빼고, 그 사람과의 열린 채팅을 닫는다', async () => {
    mockPostBlockFriend.mockResolvedValue({blockedUserId: 2});
    mockChatStore.selectedChatRoom = {userSummary: {userId: 2}};

    expect(await friendsStore.blockFriend(2)).toBe(true);

    expect(friendsStore.friendList.map(f => f.id)).toEqual([1]);
    expect(friendsStore.friendCount).toBe(1);
    expect(mockChatStore.clearSelectedChatRoom).toHaveBeenCalled();
    expect(mockToast).toHaveBeenCalledWith('차단했어요.');
  });

  it('다른 사람과의 채팅은 닫지 않는다', async () => {
    mockPostBlockFriend.mockResolvedValue({blockedUserId: 2});
    mockChatStore.selectedChatRoom = {userSummary: {userId: 1}};

    await friendsStore.blockFriend(2);

    expect(mockChatStore.clearSelectedChatRoom).not.toHaveBeenCalled();
  });

  it('실패하면 목록을 그대로 두고 false를 돌려준다', async () => {
    mockPostBlockFriend.mockRejectedValue({response: {status: 404, data: {code: 'NOT_FRIEND'}}});

    expect(await friendsStore.blockFriend(2)).toBe(false);

    expect(friendsStore.friendList).toHaveLength(2);
  });
});

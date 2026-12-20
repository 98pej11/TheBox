/**
 * useChatRoom 회귀 테스트 — 채팅방 진입/전송/정리
 *
 * "보낸 줄 알았는데 안 갔다"가 가장 아픈 자리. 소켓이 끊긴 채 전송하면
 * send가 false를 돌려주는데, 이때 입력창을 비우면 사용자가 친 내용이
 * 통째로 사라진다. 그 경로들을 잠가 둔다.
 */
const mockAlert = jest.fn();
const mockToast = jest.fn();
jest.mock('@/stores/toastStore', () => ({showToast: (...a: any[]) => mockToast(...a)}));
jest.mock('react-native', () => ({
  Alert: {alert: (...a: any[]) => mockAlert(...a)},
}));

const mockChatStore: any = {
  selectedChatRoom: null,
  editTarget: null,
  replyTarget: null,
  setCurrentUserId: jest.fn(),
  subscribeToMessages: jest.fn(),
  unsubscribeFromMessages: jest.fn(),
  clearMessages: jest.fn(),
  clearTypingState: jest.fn(),
  clearEditTarget: jest.fn(),
  clearReplyTarget: jest.fn(),
  addMessage: jest.fn(),
  trackSend: jest.fn(),
};
jest.mock('@/stores/chatStore', () => ({
  get chatStore() {
    return mockChatStore;
  },
}));

const mockWs: any = {
  isConnected: true,
  connect: jest.fn(),
  disconnect: jest.fn(),
  sendMessage: jest.fn(() => true),
  sendEdit: jest.fn(() => true),
  sendPoke: jest.fn(() => true),
  sendTyping: jest.fn(() => true),
};
jest.mock('@/stores/websocketStore', () => ({
  get websocketStore() {
    return mockWs;
  },
}));

jest.mock('@/stores/accountStore', () => ({
  accountStore: {accessToken: 'token-abc'},
}));

const mockEnterChatRoom = jest.fn(async (..._a: any[]) => ({} as any));
const mockGetOneChatRoom = jest.fn(async (..._a: any[]) => [] as any[]);
jest.mock('@/apis', () => ({
  enterChatRoom: (...a: any[]) => mockEnterChatRoom(...a),
  getOneChatRoom: (...a: any[]) => mockGetOneChatRoom(...a),
}));

const mockUpload = jest.fn(async (..._a: any[]) => 'chat/media-key.jpg');
jest.mock('@/utils/uploadUtils', () => ({
  uploadChatMediaToS3: (...a: any[]) => mockUpload(...a),
}));

import {renderHook, act} from '@testing-library/react-native';
import {useChatRoom} from '../src/hooks/useChatRoom';

const ROOM = {chatRoomId: 11, roomKey: 'room-key-1', userSummary: {}, lastMessage: null};

const setup = async () => {
  const view = renderHook(() => useChatRoom());
  // 진입 시 useEffect가 도는 비동기 초기화(enterChatRoom → getOneChatRoom)를 흘려보낸다
  await act(async () => {
    for (let i = 0; i < 6; i++) {
      await Promise.resolve();
    }
  });
  return view;
};

beforeEach(() => {
  // clearAllMocks는 호출 기록만 지우고 mockRejectedValue 같은 구현은 남긴다 —
  // 앞 테스트의 실패 설정이 뒤로 새지 않도록 매번 기본 동작을 다시 세운다
  jest.clearAllMocks();
  mockChatStore.selectedChatRoom = ROOM;
  mockChatStore.editTarget = null;
  mockChatStore.replyTarget = null;
  mockWs.isConnected = true;
  mockWs.sendMessage.mockReturnValue(true);
  mockWs.sendEdit.mockReturnValue(true);
  mockWs.sendPoke.mockReturnValue(true);
  mockWs.sendTyping.mockReturnValue(true);
  mockEnterChatRoom.mockResolvedValue({});
  mockGetOneChatRoom.mockResolvedValue([]);
  mockUpload.mockResolvedValue('chat/media-key.jpg');
});

describe('방 진입', () => {
  it('입장 → 이력 조회 → 소켓 연결 순으로 진행한다', async () => {
    await setup();

    expect(mockEnterChatRoom).toHaveBeenCalledWith(11);
    expect(mockWs.connect).toHaveBeenCalledWith('room-key-1', 'token-abc');
  });

  it('첫 로드는 BIGINT 최댓값 커서로 최신 메시지부터 가져온다', async () => {
    await setup();

    expect(mockGetOneChatRoom).toHaveBeenCalledWith(11, '9223372036854775807', 20);
  });

  it('이력 조회가 실패해도 소켓은 연결한다 (과거 메시지 없이도 대화는 가능해야 한다)', async () => {
    mockGetOneChatRoom.mockRejectedValue(new Error('500'));
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const {result} = await setup();

    expect(mockWs.connect).toHaveBeenCalled();
    expect(result.current.error).toBeNull();
  });

  it('입장 자체가 실패하면 에러 문구를 남긴다', async () => {
    mockEnterChatRoom.mockRejectedValue(new Error('403'));

    const {result} = await setup();

    expect(result.current.error).toBe('채팅방 입장에 실패했습니다.');
    expect(result.current.loading).toBe(false);
  });
});

describe('서버 메시지 이력 변환', () => {
  it('삭제·수정 표시를 읽는다 (안 읽으면 삭제된 메시지가 빈 말풍선으로 되살아난다)', async () => {
    mockGetOneChatRoom.mockResolvedValue([
      {messageId: '1', userId: '2', isMyMessage: false, content: 'x',
       isDelete: true, isEdit: true, createdAt: '2026-09-19T12:00:00Z'},
    ] as any);

    await setup();

    expect(mockChatStore.addMessage).toHaveBeenCalledWith(
      expect.objectContaining({messageId: 1, isDelete: true, isEdit: true}),
    );
  });

  it('reactions 배열에서 첫 반응 하나만 쓴다 (UI는 메시지당 1개만 표시)', async () => {
    mockGetOneChatRoom.mockResolvedValue([
      {messageId: 1, userId: 2, reactions: [{reaction: '3'}, {reaction: 5}],
       createdAt: '2026-09-19T12:00:00Z'},
    ] as any);

    await setup();

    expect(mockChatStore.addMessage).toHaveBeenCalledWith(
      expect.objectContaining({reaction: 3}),
    );
  });

  it('reactions가 비어 있으면 반응 없음으로 둔다', async () => {
    mockGetOneChatRoom.mockResolvedValue([
      {messageId: 1, userId: 2, reactions: [], createdAt: '2026-09-19T12:00:00Z'},
    ] as any);

    await setup();

    expect(mockChatStore.addMessage).toHaveBeenCalledWith(
      expect.objectContaining({reaction: undefined}),
    );
  });

  it('createdAt이 없으면 현재 시각으로 채운다 (Invalid Date 방지)', async () => {
    mockGetOneChatRoom.mockResolvedValue([{messageId: 1, userId: 2}] as any);

    await setup();

    const arg = mockChatStore.addMessage.mock.calls[0][0];
    expect(Number.isNaN(Date.parse(arg.createdAt))).toBe(false);
  });
});

describe('메시지 전송', () => {
  it('보내고 입력창을 비운다', async () => {
    const {result} = await setup();

    act(() => result.current.setMessageText('안녕'));
    act(() => result.current.handleSendMessage());

    expect(mockWs.sendMessage).toHaveBeenCalledWith('안녕');
    expect(result.current.messageText).toBe('');
  });

  it('전송에 실패하면 입력 내용을 유지한다 (재전송할 수 있도록)', async () => {
    mockWs.sendMessage.mockReturnValue(false);
    const {result} = await setup();

    act(() => result.current.setMessageText('안녕'));
    act(() => result.current.handleSendMessage());

    expect(result.current.messageText).toBe('안녕');
    expect(mockToast).toHaveBeenCalledWith(expect.stringContaining('연결이 끊겨 전송하지 못했습니다'),
    );
  });

  it('공백만 있으면 보내지 않는다', async () => {
    const {result} = await setup();

    act(() => result.current.setMessageText('   '));
    act(() => result.current.handleSendMessage());

    expect(mockWs.sendMessage).not.toHaveBeenCalled();
  });

  it('앞뒤 공백은 잘라서 보낸다', async () => {
    const {result} = await setup();

    act(() => result.current.setMessageText('  안녕  '));
    act(() => result.current.handleSendMessage());

    expect(mockWs.sendMessage).toHaveBeenCalledWith('안녕');
  });

  it('연결 전에는 알리고 보내지 않는다', async () => {
    mockWs.isConnected = false;
    const {result} = await setup();

    act(() => result.current.setMessageText('안녕'));
    act(() => result.current.handleSendMessage());

    expect(mockWs.sendMessage).not.toHaveBeenCalled();
    expect(mockToast).toHaveBeenCalledWith('연결 중입니다...');
  });
});

describe('답글', () => {
  it('원본 메시지 id를 실어 보낸다', async () => {
    mockChatStore.replyTarget = {messageId: 42, originTarget: null};
    const {result} = await setup();

    act(() => result.current.setMessageText('답글'));
    act(() => result.current.handleSendMessage());

    expect(mockWs.sendMessage).toHaveBeenCalledWith('답글', 42, 'TEXT');
    expect(mockChatStore.clearReplyTarget).toHaveBeenCalled();
  });

  it('원본이 게시물이면 게시물 id와 타입을 유지한다', async () => {
    mockChatStore.replyTarget = {
      messageId: 42,
      originTarget: {originId: 99, originType: 'POST'},
    };
    const {result} = await setup();

    act(() => result.current.setMessageText('답글'));
    act(() => result.current.handleSendMessage());

    expect(mockWs.sendMessage).toHaveBeenCalledWith('답글', 99, 'POST');
  });

  it('전송에 실패하면 답글 대상을 풀지 않는다', async () => {
    mockChatStore.replyTarget = {messageId: 42, originTarget: null};
    mockWs.sendMessage.mockReturnValue(false);
    const {result} = await setup();

    act(() => result.current.setMessageText('답글'));
    act(() => result.current.handleSendMessage());

    expect(mockChatStore.clearReplyTarget).not.toHaveBeenCalled();
  });
});

describe('메시지 수정', () => {
  it('새 메시지가 아니라 EDIT 프레임을 보낸다', async () => {
    mockChatStore.editTarget = {messageId: 42, content: '원본'};
    const {result} = await setup();

    act(() => result.current.setMessageText('고침'));
    act(() => result.current.handleSendMessage());

    expect(mockWs.sendEdit).toHaveBeenCalledWith(42, '고침');
    expect(mockWs.sendMessage).not.toHaveBeenCalled();
    expect(result.current.messageText).toBe('');
  });

  it('내용이 그대로면 아무것도 보내지 않고 편집만 푼다', async () => {
    mockChatStore.editTarget = {messageId: 42, content: '원본'};
    const {result} = await setup();

    act(() => result.current.setMessageText('원본'));
    act(() => result.current.handleSendMessage());

    expect(mockWs.sendEdit).not.toHaveBeenCalled();
    expect(mockChatStore.clearEditTarget).toHaveBeenCalled();
  });

  it('수정 전송에 실패하면 편집 모드와 입력을 그대로 둔다', async () => {
    mockChatStore.editTarget = {messageId: 42, content: '원본'};
    mockWs.sendEdit.mockReturnValue(false);
    const {result} = await setup();

    act(() => result.current.setMessageText('고침'));
    act(() => result.current.handleSendMessage());

    expect(mockChatStore.clearEditTarget).not.toHaveBeenCalled();
    expect(result.current.messageText).toBe('고침');
    expect(mockToast).toHaveBeenCalledWith(expect.stringContaining('수정하지 못했습니다'),
    );
  });
});

describe('콕 — 연타 방지', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('1.5초 안에 다시 누르면 보내지 않는다', async () => {
    const {result} = await setup();

    act(() => result.current.handleSendPoke());
    act(() => result.current.handleSendPoke());
    act(() => result.current.handleSendPoke());

    expect(mockWs.sendPoke).toHaveBeenCalledTimes(1);
  });

  it('1.5초가 지나면 다시 보낼 수 있다', async () => {
    const {result} = await setup();

    act(() => result.current.handleSendPoke());
    act(() => {jest.advanceTimersByTime(1500);});
    act(() => result.current.handleSendPoke());

    expect(mockWs.sendPoke).toHaveBeenCalledTimes(2);
  });

  it('연결이 없으면 보내지 않는다 (알림도 띄우지 않는다)', async () => {
    mockWs.isConnected = false;
    const {result} = await setup();

    act(() => result.current.handleSendPoke());

    expect(mockWs.sendPoke).not.toHaveBeenCalled();
    expect(mockToast).not.toHaveBeenCalled();
  });
});

describe('미디어 전송', () => {
  it('업로드해서 받은 mediaKey를 그대로 보낸다', async () => {
    const {result} = await setup();

    await act(async () => {
      await result.current.handleSendMedia('file:///a.jpg', 'image/jpeg');
    });

    expect(mockUpload).toHaveBeenCalledWith('file:///a.jpg', 'image/jpeg');
    expect(mockWs.sendMessage).toHaveBeenCalledWith(
      'chat/media-key.jpg', undefined, undefined, 'IMAGE',
    );
  });

  it('동영상은 VIDEO 타입으로 보낸다', async () => {
    const {result} = await setup();

    await act(async () => {
      await result.current.handleSendMedia('file:///a.mp4', 'video/mp4');
    });

    expect(mockWs.sendMessage).toHaveBeenCalledWith(
      expect.any(String), undefined, undefined, 'VIDEO',
    );
  });

  it('업로드 도중 소켓이 닫혔으면 알린다 (업로드만 되고 조용히 사라지지 않도록)', async () => {
    mockWs.sendMessage.mockReturnValue(false);
    const {result} = await setup();

    await act(async () => {
      await result.current.handleSendMedia('file:///a.jpg', 'image/jpeg');
    });

    expect(mockToast).toHaveBeenCalledWith(expect.stringContaining('연결이 끊겨 전송하지 못했습니다'),
    );
  });

  it('업로드가 실패하면 알린다', async () => {
    mockUpload.mockRejectedValue(new Error('S3 400'));
    const {result} = await setup();

    await act(async () => {
      await result.current.handleSendMedia('file:///a.jpg', 'image/jpeg');
    });

    expect(mockToast).toHaveBeenCalledWith('파일을 전송하지 못했습니다.');
    expect(mockWs.sendMessage).not.toHaveBeenCalled();
  });
});

describe('타이핑', () => {
  it('입력할 때마다 타이핑 신호를 보낸다', async () => {
    const {result} = await setup();

    act(() => result.current.handleMessageTextChange('안'));

    expect(mockWs.sendTyping).toHaveBeenCalled();
    expect(result.current.messageText).toBe('안');
  });
});

describe('화면을 벗어날 때', () => {
  it('연결만 끊고 로컬 상태를 정리한다 — 채팅방 나가기(leaveChatRoom)는 부르지 않는다', async () => {
    const {unmount} = await setup();

    act(() => unmount());

    expect(mockWs.disconnect).toHaveBeenCalled();
    expect(mockChatStore.clearMessages).toHaveBeenCalled();
    expect(mockChatStore.unsubscribeFromMessages).toHaveBeenCalled();
    expect(mockChatStore.clearTypingState).toHaveBeenCalled();
  });
});

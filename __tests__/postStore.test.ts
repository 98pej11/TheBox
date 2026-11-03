/**
 * postStore 회귀 테스트 — 목록/페이징/리액션 동기화
 */
const mockGetPost = jest.fn();
const mockGetFriendPost = jest.fn();
const mockGetPostsFeed = jest.fn();
const mockGetReaction = jest.fn();
const mockPatchReaction = jest.fn();

jest.mock('@/apis', () => ({
  getPost: (...a: any[]) => mockGetPost(...a),
  getFriendPost: (...a: any[]) => mockGetFriendPost(...a),
  getPostsFeed: (...a: any[]) => mockGetPostsFeed(...a),
  getReaction: (...a: any[]) => mockGetReaction(...a),
  patchReaction: (...a: any[]) => mockPatchReaction(...a),
}));

import postStore from '../src/stores/postStore';

const page = (ids: number[], next: string | null = null) => ({
  results: ids.map(id => ({id, hasReactions: false})),
  next,
  previous: null,
});

beforeEach(() => {
  jest.clearAllMocks();
  postStore.clearPosts();
  postStore.feed = null;
  postStore.reactionStat = null;
  postStore.error = null;
  postStore.isLoadingMore = false;
});

describe('내 게시물 조회', () => {
  it('성공하면 목록을 담고 에러를 지운다', async () => {
    mockGetPost.mockResolvedValue(page([1, 2]));

    await postStore.fetchMyPosts('my_post');

    expect(postStore.posts.map(p => p.id)).toEqual([1, 2]);
    expect(postStore.error).toBeNull();
    expect(postStore.isLoading).toBe(false);
  });

  it('실패하면 목록을 비우고 에러 문구를 남긴다', async () => {
    mockGetPost.mockRejectedValue(new Error('500'));

    await postStore.fetchMyPosts('my_post');

    expect(postStore.posts).toEqual([]);
    expect(postStore.error).toBe('데이터를 불러오는 중 오류가 발생했습니다.');
    expect(postStore.isLoading).toBe(false);
  });

  it('results가 없는 응답도 빈 배열로 받는다', async () => {
    mockGetPost.mockResolvedValue({results: undefined});

    await postStore.fetchMyPosts('my_post');

    expect(postStore.posts).toEqual([]);
  });
});

describe('무한 스크롤', () => {
  it('다음 페이지를 뒤에 이어 붙인다', async () => {
    mockGetFriendPost.mockResolvedValueOnce(page([1, 2], 'cursor-2'));
    await postStore.fetchFriendPosts(7);

    mockGetFriendPost.mockResolvedValueOnce(page([3, 4], null));
    await postStore.fetchMoreFriendPosts(7);

    expect(postStore.posts.map(p => p.id)).toEqual([1, 2, 3, 4]);
    expect(postStore.next).toBeNull();
  });

  it('next가 없으면 더 부르지 않는다 (마지막 페이지에서 무한 호출 방지)', async () => {
    mockGetFriendPost.mockResolvedValueOnce(page([1], null));
    await postStore.fetchFriendPosts(7);
    mockGetFriendPost.mockClear();

    await postStore.fetchMoreFriendPosts(7);

    expect(mockGetFriendPost).not.toHaveBeenCalled();
  });

  it('이미 불러오는 중이면 중복 요청하지 않는다', async () => {
    postStore.next = 'cursor';
    postStore.isLoadingMore = true;

    await postStore.fetchMoreMyPosts('my_post');

    expect(mockGetPost).not.toHaveBeenCalled();
  });

  it('추가 로드가 실패해도 이미 본 목록은 지우지 않는다', async () => {
    mockGetPost.mockResolvedValueOnce(page([1, 2], 'cursor-2'));
    await postStore.fetchMyPosts('my_post');
    postStore.next = 'cursor-2';

    mockGetPost.mockRejectedValueOnce(new Error('500'));
    await postStore.fetchMoreMyPosts('my_post');

    expect(postStore.posts.map(p => p.id)).toEqual([1, 2]);
    expect(postStore.isLoadingMore).toBe(false);
  });
});

describe('24시간 롤링 피드', () => {
  it('성공하면 피드를 담는다', async () => {
    mockGetPostsFeed.mockResolvedValue({members: [], totalMemberCount: 0});

    await postStore.fetchFeed();

    expect(postStore.feed).not.toBeNull();
    expect(postStore.isFeedLoading).toBe(false);
  });

  it('실패하면 로딩을 끄고 에러를 남긴다', async () => {
    mockGetPostsFeed.mockRejectedValue(new Error('500'));

    await postStore.fetchFeed();

    expect(postStore.error).toBe('피드를 불러오는 중 오류가 발생했습니다.');
    expect(postStore.isFeedLoading).toBe(false);
  });
});

describe('리액션 동기화', () => {
  it('목록에 있는 게시물의 리액션 여부를 갱신한다', async () => {
    mockGetPost.mockResolvedValue(page([1]));
    await postStore.fetchMyPosts('my_post');

    mockPatchReaction.mockResolvedValue({hasReactions: true, stats: []});
    await postStore.updateReaction(1, 3);

    expect(postStore.posts[0].hasReactions).toBe(true);
  });

  it('피드에만 있는 게시물도 같이 갱신한다 (피드는 posts에 없다)', async () => {
    mockGetPostsFeed.mockResolvedValue({
      members: [{userId: 9, posts: [{id: 42, hasReactions: false}]}],
      totalMemberCount: 1,
    });
    await postStore.fetchFeed();

    mockPatchReaction.mockResolvedValue({hasReactions: true, stats: []});
    await postStore.updateReaction(42, 1);

    expect(postStore.feed!.members[0].posts[0].hasReactions).toBe(true);
  });

  it('리액션 갱신이 실패하면 에러만 남기고 터지지 않는다', async () => {
    mockPatchReaction.mockRejectedValue(new Error('500'));

    await expect(postStore.updateReaction(1, 1)).resolves.toBeUndefined();
    expect(postStore.error).toBe('데이터를 불러오는 중 오류가 발생했습니다.');
  });
});

describe('clearPosts', () => {
  it('목록과 커서를 모두 되돌린다', async () => {
    mockGetPost.mockResolvedValue(page([1], 'cursor'));
    await postStore.fetchMyPosts('my_post');
    postStore.next = 'cursor';

    postStore.clearPosts();

    expect(postStore.posts).toEqual([]);
    expect(postStore.next).toBeNull();
    expect(postStore.previous).toBeNull();
  });
});

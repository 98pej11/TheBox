/**
 * useEmojiReactions 회귀 테스트 — 리액션 모달
 */
const mockAlert = jest.fn();
const mockToast = jest.fn();
jest.mock('@/stores/toastStore', () => ({showToast: (...a: any[]) => mockToast(...a)}));
jest.mock('react-native', () => ({Alert: {alert: (...a: any[]) => mockAlert(...a)}}));

const mockPostStore = {
  fetchReactionStat: jest.fn(async () => {}),
  updateReaction: jest.fn(async () => {}),
};
jest.mock('@/stores/postStore', () => ({
  __esModule: true,
  get default() {
    return mockPostStore;
  },
}));

jest.mock('@/apis', () => ({patchReaction: jest.fn()}));

import {renderHook, act} from '@testing-library/react-native';
import {useEmojiReactions} from '../src/hooks/useEmojiReactions';

beforeEach(() => {
  jest.clearAllMocks();
  mockPostStore.fetchReactionStat.mockResolvedValue(undefined);
  mockPostStore.updateReaction.mockResolvedValue(undefined);
});

describe('모달 열기', () => {
  it('통계를 불러온 뒤 연다', async () => {
    const {result} = renderHook(() => useEmojiReactions());

    await act(async () => {
      await result.current.handleEmojiButtonPress(42);
    });

    expect(mockPostStore.fetchReactionStat).toHaveBeenCalledWith(42);
    expect(result.current.isReactionStatsOpen).toBe(true);
    expect(result.current.currentPostId).toBe(42);
    expect(result.current.isLoadingStats).toBe(false);
  });

  it('버튼 위치를 재서 모달을 띄울 좌표로 쓴다', async () => {
    const {result} = renderHook(() => useEmojiReactions());
    result.current.emojiButtonRefs.current[42] = {
      measure: (cb: any) => cb(0, 0, 30, 20, 100, 200),
    };

    await act(async () => {
      await result.current.handleEmojiButtonPress(42);
    });

    expect(result.current.emojiButtonLayout).toEqual({
      x: 100, y: 200, width: 30, height: 20,
    });
  });

  it('측정할 ref가 없어도 모달은 열린다', async () => {
    const {result} = renderHook(() => useEmojiReactions());

    await act(async () => {
      await result.current.handleEmojiButtonPress(42);
    });

    expect(result.current.isReactionStatsOpen).toBe(true);
    expect(result.current.emojiButtonLayout).toBeNull();
  });
});

describe('이모지 선택', () => {
  it('모달을 닫지 않고 반응만 반영한다', async () => {
    const {result} = renderHook(() => useEmojiReactions());
    await act(async () => {
      await result.current.handleEmojiButtonPress(42);
    });

    await act(async () => {
      await result.current.handleEmojiPick('❤️', 1);
    });

    expect(mockPostStore.updateReaction).toHaveBeenCalledWith(42, 1);
    expect(result.current.isReactionStatsOpen).toBe(true);
  });

  it('열린 게시물이 없으면 아무것도 안 한다', async () => {
    const {result} = renderHook(() => useEmojiReactions());

    await act(async () => {
      await result.current.handleEmojiPick('❤️', 1);
    });

    expect(mockPostStore.updateReaction).not.toHaveBeenCalled();
  });

  it('실패하면 알린다', async () => {
    mockPostStore.updateReaction.mockRejectedValue(new Error('500'));
    const {result} = renderHook(() => useEmojiReactions());
    await act(async () => {
      await result.current.handleEmojiButtonPress(42);
    });

    await act(async () => {
      await result.current.handleEmojiPick('❤️', 1);
    });

    expect(mockToast).toHaveBeenCalledWith('반응 추가에 실패했습니다.');
  });
});

describe('모달 닫기', () => {
  it('열린 게시물과 좌표를 모두 되돌린다', async () => {
    const {result} = renderHook(() => useEmojiReactions());
    result.current.emojiButtonRefs.current[42] = {
      measure: (cb: any) => cb(0, 0, 30, 20, 100, 200),
    };
    await act(async () => {
      await result.current.handleEmojiButtonPress(42);
    });

    act(() => result.current.closeReactionStatsModal());

    expect(result.current.isReactionStatsOpen).toBe(false);
    expect(result.current.currentPostId).toBeNull();
    expect(result.current.emojiButtonLayout).toBeNull();
  });
});

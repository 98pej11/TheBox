/**
 * useComments 회귀 테스트 — 게시물별 댓글 입력 상태
 *
 * 입력값을 postId별로 나눠 들고 있다. 이 분리가 깨지면 한 게시물에 친 댓글이
 * 다른 게시물 입력창에 나타난다.
 */
const mockAlert = jest.fn();
const mockKeyboardDismiss = jest.fn();
jest.mock('react-native', () => ({
  Alert: {alert: (...a: any[]) => mockAlert(...a)},
  Keyboard: {dismiss: () => mockKeyboardDismiss()},
  TextInput: {},
}));

import {renderHook, act} from '@testing-library/react-native';
import {useComments} from '../src/hooks/useComments';

beforeEach(() => jest.clearAllMocks());

describe('게시물별 입력 분리', () => {
  it('게시물마다 따로 담는다', () => {
    const {result} = renderHook(() => useComments());

    act(() => result.current.handleCommentChange(1, '첫번째 글에 댓글'));
    act(() => result.current.handleCommentChange(2, '두번째 글에 댓글'));

    expect(result.current.commentTexts[1]).toBe('첫번째 글에 댓글');
    expect(result.current.commentTexts[2]).toBe('두번째 글에 댓글');
  });

  it('전송하면 그 게시물 입력만 비운다', async () => {
    const {result} = renderHook(() => useComments());

    act(() => result.current.handleCommentChange(1, '댓글'));
    act(() => result.current.handleCommentChange(2, '남아야 함'));
    await act(async () => {
      await result.current.handleSendComment(1);
    });

    expect(result.current.commentTexts[1]).toBe('');
    expect(result.current.commentTexts[2]).toBe('남아야 함');
  });
});

describe('빈 댓글', () => {
  it.each([
    ['입력한 적 없음', undefined],
    ['빈 문자열', ''],
    ['공백만', '   '],
  ])('%s 이면 알리고 보내지 않는다', async (_l, text) => {
    const {result} = renderHook(() => useComments());

    if (text !== undefined) {
      act(() => result.current.handleCommentChange(1, text));
    }
    await act(async () => {
      await result.current.handleSendComment(1);
    });

    expect(mockAlert).toHaveBeenCalledWith('알림', '댓글을 입력해주세요.');
    expect(mockKeyboardDismiss).not.toHaveBeenCalled();
  });
});

describe('전송 성공', () => {
  it('키보드를 내린다', async () => {
    const {result} = renderHook(() => useComments());

    act(() => result.current.handleCommentChange(1, '댓글'));
    await act(async () => {
      await result.current.handleSendComment(1);
    });

    expect(mockKeyboardDismiss).toHaveBeenCalled();
  });
});

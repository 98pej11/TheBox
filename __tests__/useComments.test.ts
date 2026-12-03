/**
 * useComments 회귀 테스트 — 게시물 메시지(DM) 입력과 전송
 *
 * 게시물 댓글은 없고 작성자에게 1:1 DM으로 보낸다 (api_spec "Post Comment → DM Flow").
 * - 입력값은 postId별로 나눠 든다 (섞이면 다른 게시물 입력창에 글이 나타난다)
 * - 채팅방을 만들고 그 roomKey 소켓으로 originType POST SEND를 보낸다
 * - 서버가 내 SEND를 돌려줘야 성공, 에러 프레임/연결 실패면 입력을 남긴다
 */
const mockAlert = jest.fn();
const mockToast = jest.fn();
jest.mock('@/stores/toastStore', () => ({showToast: (...a: any[]) => mockToast(...a)}));
const mockKeyboardDismiss = jest.fn();
jest.mock('react-native', () => ({
  Alert: {alert: (...a: any[]) => mockAlert(...a)},
  Keyboard: {dismiss: () => mockKeyboardDismiss()},
  TextInput: {},
}));

const mockCreateChatRoom = jest.fn();
jest.mock('@/apis', () => ({
  createChatRoom: (...a: any[]) => mockCreateChatRoom(...a),
}));
jest.mock('@/apis/apiEndpoints', () => ({WS_BASE_URL: 'wss://test'}));
jest.mock('@/stores/accountStore', () => ({
  accountStore: {userId: 7, accessToken: 'jwt'},
}));

// 서버 응답을 테스트마다 정하는 가짜 WebSocket
type Reply = (ws: FakeSocket, sent: any) => void;
let reply: Reply;
const sockets: FakeSocket[] = [];
class FakeSocket {
  onopen: (() => void) | null = null;
  onmessage: ((e: {data: string}) => void) | null = null;
  onerror: (() => void) | null = null;
  sent: any[] = [];
  closed = false;
  constructor(public url: string) {
    sockets.push(this);
    setTimeout(() => this.onopen?.(), 0);
  }
  send(raw: string) {
    const data = JSON.parse(raw);
    this.sent.push(data);
    setTimeout(() => reply(this, data), 0);
  }
  close() {
    this.closed = true;
  }
  emit(data: any) {
    this.onmessage?.({data: JSON.stringify(data)});
  }
}
(globalThis as any).WebSocket = FakeSocket;

import {renderHook, act} from '@testing-library/react-native';
import {useComments} from '../src/hooks/useComments';

const echoMine: Reply = (ws, sent) =>
  ws.emit({eventType: 'SEND', messageId: 1, userId: 7, ...sent});

beforeEach(() => {
  jest.clearAllMocks();
  sockets.length = 0;
  mockCreateChatRoom.mockResolvedValue({chatRoomId: 3, roomKey: 'room-abc'});
  reply = echoMine;
});

const send = async (result: any, postId: number, authorId = 99) => {
  await act(async () => {
    await result.current.handleSendComment(postId, authorId);
  });
};

describe('게시물별 입력 분리', () => {
  it('게시물마다 따로 담는다', () => {
    const {result} = renderHook(() => useComments());

    act(() => result.current.handleCommentChange(1, '첫번째 글에 메시지'));
    act(() => result.current.handleCommentChange(2, '두번째 글에 메시지'));

    expect(result.current.commentTexts[1]).toBe('첫번째 글에 메시지');
    expect(result.current.commentTexts[2]).toBe('두번째 글에 메시지');
  });

  it('전송하면 그 게시물 입력만 비운다', async () => {
    const {result} = renderHook(() => useComments());

    act(() => result.current.handleCommentChange(1, '메시지'));
    act(() => result.current.handleCommentChange(2, '남아야 함'));
    await send(result, 1);

    expect(result.current.commentTexts[1]).toBe('');
    expect(result.current.commentTexts[2]).toBe('남아야 함');
  });
});

describe('보내지 않는 경우', () => {
  it.each([
    ['입력한 적 없음', undefined],
    ['빈 문자열', ''],
    ['공백만', '   '],
  ])('%s 이면 알리고 보내지 않는다', async (_l, text) => {
    const {result} = renderHook(() => useComments());

    if (text !== undefined) {
      act(() => result.current.handleCommentChange(1, text));
    }
    await send(result, 1);

    expect(mockToast).toHaveBeenCalledWith('메시지를 입력해주세요.');
    expect(mockCreateChatRoom).not.toHaveBeenCalled();
  });

  it('내 게시물에는 보내지 않는다', async () => {
    const {result} = renderHook(() => useComments());

    act(() => result.current.handleCommentChange(1, '메시지'));
    await send(result, 1, 7);

    expect(mockCreateChatRoom).not.toHaveBeenCalled();
    expect(result.current.commentTexts[1]).toBe('메시지');
  });
});

describe('전송 성공', () => {
  it('작성자와 채팅방을 만들고 그 방 소켓으로 POST 출처 SEND를 보낸다', async () => {
    const {result} = renderHook(() => useComments());

    act(() => result.current.handleCommentChange(5, '  사진 좋다  '));
    await send(result, 5, 42);

    expect(mockCreateChatRoom).toHaveBeenCalledWith(42);
    expect(sockets[0].url).toBe('wss://test/ws/chat/room-abc/?token=jwt');
    expect(sockets[0].sent).toEqual([
      {
        eventType: 'SEND',
        messageType: 'TEXT',
        content: '사진 좋다',
        originId: 5,
        originType: 'POST',
      },
    ]);
    expect(sockets[0].closed).toBe(true);
    expect(mockKeyboardDismiss).toHaveBeenCalled();
  });

  it('상대가 보낸 메시지가 먼저 와도 내 SEND가 돌아올 때까지 기다린다', async () => {
    reply = (ws, sent) => {
      ws.emit({eventType: 'TYPING', userId: 99});
      ws.emit({eventType: 'SEND', messageId: 9, userId: 99, content: '상대'});
      echoMine(ws, sent);
    };
    const {result} = renderHook(() => useComments());

    act(() => result.current.handleCommentChange(1, '메시지'));
    await send(result, 1);

    expect(result.current.commentTexts[1]).toBe('');
  });
});

describe('전송 실패', () => {
  it('서버 에러 프레임이면 입력을 남기고 알린다', async () => {
    reply = ws => ws.emit({error: '차단된 사용자'});
    const {result} = renderHook(() => useComments());

    act(() => result.current.handleCommentChange(1, '메시지'));
    await send(result, 1);

    expect(result.current.commentTexts[1]).toBe('메시지');
    expect(mockToast).toHaveBeenCalledWith('메시지 전송에 실패했습니다. 잠시 후 다시 시도해 주세요.',
    );
  });

  it('채팅방 생성이 실패하면 소켓을 열지 않는다', async () => {
    mockCreateChatRoom.mockRejectedValue({response: {status: 400}});
    const {result} = renderHook(() => useComments());

    act(() => result.current.handleCommentChange(1, '메시지'));
    await send(result, 1);

    expect(sockets).toHaveLength(0);
    expect(result.current.commentTexts[1]).toBe('메시지');
  });
});

/**
 * websocketStore 회귀 테스트 — 채팅 소켓 연결/재연결/전송
 *
 * SSE와 같은 종류의 문제(끊긴 뒤 안 살아남, 재연결 엔진 중첩)가 여기도
 * 생길 수 있다. 소켓은 실기기에서 재현이 어려우므로 가짜 소켓으로 잠가 둔다.
 */

class MockWebSocket {
  static OPEN = 1;
  static CLOSED = 3;
  static instances: MockWebSocket[] = [];

  onopen: (() => void) | null = null;
  onmessage: ((e: any) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  readyState = 0;
  sent: string[] = [];
  closedWith: number | null = null;

  constructor(public url: string) {
    MockWebSocket.instances.push(this);
  }

  send(payload: string) {
    this.sent.push(payload);
  }

  close(code?: number) {
    this.closedWith = code ?? 1000;
    this.readyState = MockWebSocket.CLOSED;
  }

  /** 서버가 연결을 받아줬다 */
  open() {
    this.readyState = MockWebSocket.OPEN;
    this.onopen?.();
  }

  /** 연결이 끊겼다 (네트워크 등) */
  drop() {
    this.readyState = MockWebSocket.CLOSED;
    this.onclose?.();
  }

  receive(data: any) {
    this.onmessage?.({data: typeof data === 'string' ? data : JSON.stringify(data)});
  }
}

(globalThis as any).WebSocket = MockWebSocket;

import {websocketStore} from '../src/stores/websocketStore';

const last = () => MockWebSocket.instances[MockWebSocket.instances.length - 1];
const parsed = (ws: MockWebSocket) => ws.sent.map(s => JSON.parse(s));

beforeEach(() => {
  jest.useFakeTimers();
  websocketStore.disconnect();
  MockWebSocket.instances.length = 0;
});

afterEach(() => {
  websocketStore.disconnect();
  jest.useRealTimers();
});

describe('연결', () => {
  it('방 키와 토큰을 URL에 싣는다', () => {
    websocketStore.connect('room-1', 'token-abc');

    expect(last().url).toContain('/ws/chat/room-1/');
    expect(last().url).toContain('token=token-abc');
  });

  it('열리면 연결 상태가 켜진다', () => {
    websocketStore.connect('room-1', 'token-abc');
    expect(websocketStore.isConnected).toBe(false);

    last().open();

    expect(websocketStore.isConnected).toBe(true);
  });

  it('다른 방으로 옮기면 이전 소켓을 닫는다', () => {
    websocketStore.connect('room-1', 't');
    const first = last();
    first.open();

    websocketStore.connect('room-2', 't');

    expect(first.closedWith).toBe(1000);
    expect(last().url).toContain('room-2');
  });

  it('방을 옮길 때 이전 소켓의 onclose가 재연결을 일으키지 않는다', () => {
    websocketStore.connect('room-1', 't');
    const first = last();
    first.open();

    websocketStore.connect('room-2', 't');
    const before = MockWebSocket.instances.length;

    // 이전 소켓의 핸들러는 떼어졌어야 한다
    first.onclose?.();
    jest.advanceTimersByTime(3000);

    expect(MockWebSocket.instances).toHaveLength(before);
  });
});

describe('재연결', () => {
  it('끊기면 3초 뒤 다시 붙는다', () => {
    websocketStore.connect('room-1', 't');
    last().open();

    last().drop();
    expect(websocketStore.isConnected).toBe(false);

    jest.advanceTimersByTime(3000);

    expect(MockWebSocket.instances).toHaveLength(2);
  });

  it('5회까지만 재시도하고 멈춘다 (무한 재연결 방지)', () => {
    websocketStore.connect('room-1', 't');

    for (let i = 0; i < 20; i++) {
      last().drop();
      jest.advanceTimersByTime(3000);
    }

    // 최초 1회 + 재시도 5회
    expect(MockWebSocket.instances).toHaveLength(6);
  });

  it('연결에 성공하면 재시도 횟수가 초기화된다', () => {
    websocketStore.connect('room-1', 't');

    for (let i = 0; i < 4; i++) {
      last().drop();
      jest.advanceTimersByTime(3000);
    }
    last().open();

    // 초기화됐으니 다시 5번 더 재시도할 수 있어야 한다
    const before = MockWebSocket.instances.length;
    for (let i = 0; i < 10; i++) {
      last().drop();
      jest.advanceTimersByTime(3000);
    }

    expect(MockWebSocket.instances.length).toBe(before + 5);
  });

  it('직접 끊은 경우에는 재연결하지 않는다', () => {
    websocketStore.connect('room-1', 't');
    last().open();

    websocketStore.disconnect();
    jest.advanceTimersByTime(10000);

    expect(MockWebSocket.instances).toHaveLength(1);
  });

  it('disconnect는 예약된 재연결 타이머도 취소한다', () => {
    websocketStore.connect('room-1', 't');
    last().drop();

    websocketStore.disconnect();
    jest.advanceTimersByTime(10000);

    expect(MockWebSocket.instances).toHaveLength(1);
  });
});

describe('메시지 수신', () => {
  it('JSON을 파싱해 모든 핸들러에 넘긴다', () => {
    const a = jest.fn();
    const b = jest.fn();
    websocketStore.connect('room-1', 't');
    websocketStore.addMessageHandler(a);
    websocketStore.addMessageHandler(b);

    last().receive({eventType: 'SEND', content: '안녕'});

    expect(a).toHaveBeenCalledWith({eventType: 'SEND', content: '안녕'});
    expect(b).toHaveBeenCalledWith({eventType: 'SEND', content: '안녕'});
  });

  it('깨진 JSON이 와도 연결이 죽지 않는다', () => {
    const handler = jest.fn();
    websocketStore.connect('room-1', 't');
    websocketStore.addMessageHandler(handler);
    jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => last().receive('{not json')).not.toThrow();
    expect(handler).not.toHaveBeenCalled();
  });

  it('핸들러를 떼면 더 이상 받지 않는다', () => {
    const handler = jest.fn();
    websocketStore.connect('room-1', 't');
    websocketStore.addMessageHandler(handler);
    websocketStore.removeMessageHandler(handler);

    last().receive({eventType: 'SEND'});

    expect(handler).not.toHaveBeenCalled();
  });

  it('재연결 뒤에도 핸들러가 살아 있다', () => {
    const handler = jest.fn();
    websocketStore.connect('room-1', 't');
    websocketStore.addMessageHandler(handler);

    last().drop();
    jest.advanceTimersByTime(3000);
    last().receive({eventType: 'SEND'});

    expect(handler).toHaveBeenCalled();
  });
});

describe('전송', () => {
  beforeEach(() => {
    websocketStore.connect('room-1', 't');
    last().open();
  });

  it('연결이 열려 있어야만 보낸다', () => {
    expect(websocketStore.sendTyping()).toBe(true);

    last().readyState = MockWebSocket.CLOSED;
    expect(websocketStore.sendTyping()).toBe(false);
  });

  it('SEND는 방 키를 싣지 않는다 (URL로 식별한다)', () => {
    websocketStore.sendMessage('안녕');

    expect(parsed(last())[0]).toEqual({
      eventType: 'SEND',
      messageType: 'TEXT',
      content: '안녕',
      originId: null,
      originType: null,
    });
  });

  it('답글은 원본 정보를 함께 싣는다', () => {
    websocketStore.sendMessage('답글', 42, 'MESSAGE');

    expect(parsed(last())[0]).toMatchObject({originId: 42, originType: 'MESSAGE'});
  });

  it('이미지/비디오 타입을 실을 수 있다', () => {
    websocketStore.sendMessage('media-key', undefined, undefined, 'IMAGE');

    expect(parsed(last())[0]).toMatchObject({messageType: 'IMAGE', content: 'media-key'});
  });

  it('콕은 대상을 싣지 않는다 (서버가 상대를 정한다)', () => {
    websocketStore.sendPoke();

    expect(parsed(last())[0]).toEqual({eventType: 'POKE'});
  });

  it.each([
    ['리액션', () => websocketStore.sendReaction(1, 3), {eventType: 'REACTION', messageId: 1, reaction: 3}],
    ['읽음', () => websocketStore.sendRead([1, 2]), {eventType: 'READ', messageIds: [1, 2]}],
    ['수정', () => websocketStore.sendEdit(1, '고침'), {eventType: 'EDIT', messageId: 1, content: '고침'}],
    ['삭제', () => websocketStore.sendDelete(1), {eventType: 'DELETE', messageId: 1}],
  ])('%s 프레임', (_l, act, expected) => {
    act();
    expect(parsed(last())[0]).toEqual(expected);
  });

  it('끊긴 상태에서 보내면 false를 돌려주고 던지지 않는다', () => {
    websocketStore.disconnect();

    expect(websocketStore.sendMessage('안녕')).toBe(false);
  });
});

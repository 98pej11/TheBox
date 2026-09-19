/**
 * SSE 재연결 로직 회귀 테스트
 *
 * 서버가 /notifications/stream에 500을 돌려줄 때 앱이 무한 재연결하며
 * 로그를 도배하던 문제를 막는다.
 */

// polyfill을 우리가 조종할 수 있는 가짜 구현으로 대체
const mockInstances: MockEventSource[] = [];

class MockEventSource {
  onopen: (() => void) | null = null;
  onerror: ((event: any) => void) | null = null;
  readyState = 0;
  closed = false;

  constructor(public url: string, public options: any) {
    mockInstances.push(this);
  }

  addEventListener() {}

  close() {
    this.closed = true;
    this.readyState = 2;
  }

  /** polyfill이 HTTP 상태 실패 시 하는 동작: close() 후 ConnectionEvent 발행 */
  emitStatus(status: number) {
    this.close();
    this.onerror?.({status, statusText: undefined, headers: {}});
  }

  /** 열려 있던 스트림이 끊긴 경우: polyfill이 자체 재연결하며 readyState 0 */
  emitStreamDrop() {
    this.readyState = 0;
    this.onerror?.({error: new Error('network')});
  }

  emitOpen() {
    this.readyState = 1;
    this.onopen?.();
  }
}

// getter로 감싸 클래스 선언(TDZ) 이후에 참조되도록 한다
jest.mock('event-source-polyfill', () => ({
  get EventSourcePolyfill() {
    return MockEventSource;
  },
}));

const mockPostRefreshToken = jest.fn();
jest.mock('@/apis', () => ({
  postRefreshToken: (...args: any[]) => mockPostRefreshToken(...args),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
}));

jest.mock('../src/stores/accountStore', () => ({
  accountStore: {accessToken: 'token-abc', refreshToken: 'refresh-abc'},
}));

import {NotificationSSEService} from '../src/services/notificationSSE';

describe('NotificationSSEService 재연결', () => {
  let service: NotificationSSEService;

  beforeEach(() => {
    jest.useFakeTimers();
    mockInstances.length = 0;
    mockPostRefreshToken.mockReset();
    service = new NotificationSSEService();
  });

  afterEach(() => {
    service.disconnect();
    jest.useRealTimers();
  });

  it('연속 500이면 재시도 상한에서 멈추고 포기를 알린다', async () => {
    const onGiveUp = jest.fn();
    service.onPermanentFailure = onGiveUp;

    await service.connect();

    // 매번 500으로 응답 → 상한(5회)까지만 재시도해야 한다
    for (let i = 0; i < 20; i++) {
      mockInstances[mockInstances.length - 1].emitStatus(500);
      jest.runOnlyPendingTimers();
      await Promise.resolve();
    }

    // 최초 1회 + 재시도 5회
    expect(mockInstances).toHaveLength(6);
    expect(onGiveUp).toHaveBeenCalledTimes(1);
  });

  it('열린 스트림이 끊기면 polyfill에 맡기고 직접 재연결하지 않는다', async () => {
    await service.connect();
    mockInstances[0].emitOpen();

    mockInstances[0].emitStreamDrop();
    jest.runOnlyPendingTimers();
    await Promise.resolve();

    // 새 EventSource를 만들지 않아야 한다 (재연결 엔진 중첩 방지)
    expect(mockInstances).toHaveLength(1);
  });

  it('열리자마자 500이 반복돼도 재시도 상한이 초기화되지 않는다', async () => {
    const onGiveUp = jest.fn();
    service.onPermanentFailure = onGiveUp;

    await service.connect();

    // 연결은 성공하지만 곧바로 500으로 죽는 플래핑 상황
    for (let i = 0; i < 20; i++) {
      const current = mockInstances[mockInstances.length - 1];
      current.emitOpen();
      current.emitStatus(500);
      jest.runOnlyPendingTimers();
      await Promise.resolve();
    }

    // 안정화 시간(30초)을 못 넘겼으므로 상한이 리셋되면 안 된다
    expect(mockInstances.length).toBeLessThanOrEqual(6);
    expect(onGiveUp).toHaveBeenCalled();
  });

  it('연결이 충분히 유지되면 재시도 상한이 초기화된다', async () => {
    await service.connect();
    mockInstances[0].emitOpen();

    // 안정화 시간 경과
    jest.advanceTimersByTime(30000);

    mockInstances[0].emitStatus(500);
    jest.runOnlyPendingTimers();
    await Promise.resolve();

    expect(mockInstances).toHaveLength(2);
  });

  it('401이면 토큰을 갱신하고 다시 연결한다', async () => {
    mockPostRefreshToken.mockResolvedValue({
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
    });

    await service.connect();
    mockInstances[0].emitStatus(401);

    // onerror가 async라 마이크로태스크를 비운다
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();

    expect(mockPostRefreshToken).toHaveBeenCalledWith('refresh-abc');
  });

  it('disconnect는 예약된 재연결을 취소한다', async () => {
    await service.connect();
    mockInstances[0].emitStatus(500);

    service.disconnect();
    jest.runOnlyPendingTimers();
    await Promise.resolve();

    expect(mockInstances).toHaveLength(1);
  });
});

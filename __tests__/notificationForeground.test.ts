/**
 * 포그라운드 복귀 시 SSE 재연결 회귀 테스트
 *
 * SSE가 한 번 끊기면(백그라운드 전환, 재연결 소진) 되살릴 경로가 없어
 * 재로그인 전까지 알림이 조용히 멈추던 문제를 막는다.
 */

type AppStateHandler = (next: string) => void;

const mockAppStateHandlers: AppStateHandler[] = [];

jest.mock('react-native', () => ({
  AppState: {
    currentState: 'active',
    addEventListener: jest.fn((_type: string, handler: AppStateHandler) => {
      mockAppStateHandlers.push(handler);
      return {
        remove: jest.fn(() => {
          const i = mockAppStateHandlers.indexOf(handler);
          if (i >= 0) {
            mockAppStateHandlers.splice(i, 1);
          }
        }),
      };
    }),
  },
}));

const mockSSE = {
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  connect: jest.fn(),
  disconnect: jest.fn(),
  onPermanentFailure: null as null | (() => void),
};

jest.mock('../src/services/notificationSSE', () => ({
  get notificationSSE() {
    return mockSSE;
  },
}));

const mockAccountStore = {accessToken: 'token-abc' as string | null};
jest.mock('../src/stores/accountStore', () => ({
  get accountStore() {
    return mockAccountStore;
  },
}));

jest.mock('../src/stores/sseNotificationToastStore', () => ({
  sseNotificationToastStore: {showNotification: jest.fn()},
}));

const mockGetNotifications = jest.fn(() => Promise.resolve({data: []}));
jest.mock('@/apis', () => ({
  getNotifications: () => mockGetNotifications(),
  patchNotificationRead: jest.fn(),
  deleteNotification: jest.fn(),
}));

import {PostNotificationStore} from '../src/stores/postNotificationStore';

/** 앱을 백그라운드로 보냈다가 다시 켠다 */
function goBackgroundAndReturn() {
  mockAppStateHandlers.forEach(h => h('background'));
  mockAppStateHandlers.forEach(h => h('active'));
}

describe('포그라운드 복귀 시 SSE 재연결', () => {
  let store: PostNotificationStore;

  beforeEach(() => {
    mockAppStateHandlers.length = 0;
    mockSSE.addEventListener.mockClear();
    mockSSE.removeEventListener.mockClear();
    mockSSE.connect.mockClear();
    mockSSE.disconnect.mockClear();
    mockSSE.onPermanentFailure = null;
    mockGetNotifications.mockClear();
    mockAccountStore.accessToken = 'token-abc';
    store = new PostNotificationStore();
  });

  it('connectSSE()가 포그라운드 감시를 건다', () => {
    store.connectSSE();

    expect(mockAppStateHandlers).toHaveLength(1);
  });

  it('백그라운드에서 돌아오면 끊고 다시 연결한다', () => {
    store.connectSSE();
    mockSSE.connect.mockClear();
    mockSSE.disconnect.mockClear();

    goBackgroundAndReturn();

    // 플래그가 true여도 건너뛰지 않고 새로 맺어야 한다
    expect(mockSSE.disconnect).toHaveBeenCalledTimes(1);
    expect(mockSSE.connect).toHaveBeenCalledTimes(1);
    expect(store.isSSEConnected).toBe(true);
  });

  it('백그라운드 동안 놓친 알림을 목록으로 메운다', () => {
    store.connectSSE();
    mockGetNotifications.mockClear();

    goBackgroundAndReturn();

    expect(mockGetNotifications).toHaveBeenCalledTimes(1);
  });

  it('포그라운드에 머무는 동안에는 재연결하지 않는다', () => {
    store.connectSSE();
    mockSSE.connect.mockClear();

    mockAppStateHandlers.forEach(h => h('active'));

    expect(mockSSE.connect).not.toHaveBeenCalled();
  });

  it('재연결을 소진해 포기한 뒤에도 복귀로 되살아난다', () => {
    store.connectSSE();

    // 서비스가 재시도를 모두 쓰고 연결을 포기한 상황
    mockSSE.onPermanentFailure?.();
    expect(store.isSSEConnected).toBe(false);

    mockSSE.connect.mockClear();
    goBackgroundAndReturn();

    expect(mockSSE.connect).toHaveBeenCalledTimes(1);
    expect(store.isSSEConnected).toBe(true);
    // 포기하며 떼어낸 핸들러를 다시 걸어야 알림이 실제로 도착한다
    expect(mockSSE.addEventListener).toHaveBeenCalled();
    expect(mockSSE.onPermanentFailure).not.toBeNull();
  });

  it('로그아웃 상태에서 복귀하면 연결하지 않는다', () => {
    store.connectSSE();
    mockSSE.connect.mockClear();

    mockAccountStore.accessToken = null;
    goBackgroundAndReturn();

    expect(mockSSE.connect).not.toHaveBeenCalled();
  });

  it('disconnectSSE()가 포그라운드 감시까지 해제한다', () => {
    store.connectSSE();
    store.disconnectSSE();

    expect(mockAppStateHandlers).toHaveLength(0);

    mockSSE.connect.mockClear();
    goBackgroundAndReturn();

    expect(mockSSE.connect).not.toHaveBeenCalled();
  });
});

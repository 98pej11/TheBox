/**
 * accountStore 회귀 테스트 — 로그인 / 자동로그인 / 로그아웃 / 토큰 영속
 *
 * 이 앱에서 가장 조용히 실패하는 자리. 토큰이 저장소와 메모리 중 한쪽에만
 * 남으면 "가끔 로그인이 풀려요"로만 나타나고 재현이 거의 안 된다.
 */

const store: Record<string, string> = {};
const mockAsyncStorage = {
  getItem: jest.fn(async (k: string) => (k in store ? store[k] : null)),
  setItem: jest.fn(async (k: string, v: string) => {store[k] = v;}),
  removeItem: jest.fn(async (k: string) => {delete store[k];}),
  multiRemove: jest.fn(async (ks: string[]) => {ks.forEach(k => delete store[k]);}),
};
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  get default() {
    return mockAsyncStorage;
  },
}));

const mockApis = {
  postLogin: jest.fn(),
  postSignUp: jest.fn(),
  postEmailCode: jest.fn(),
  getMyProfile: jest.fn(),
  getMyInfo: jest.fn(),
  postDeviceToken: jest.fn(async (..._a: any[]) => ({})),
  deleteDeviceToken: jest.fn(async (..._a: any[]) => ({})),
};
jest.mock('@/apis', () => ({
  postLogin: (...a: any[]) => mockApis.postLogin(...a),
  postSignUp: (...a: any[]) => mockApis.postSignUp(...a),
  postEmailCode: (...a: any[]) => mockApis.postEmailCode(...a),
  getMyProfile: (...a: any[]) => mockApis.getMyProfile(...a),
  getMyInfo: (...a: any[]) => mockApis.getMyInfo(...a),
  postDeviceToken: (...a: any[]) => mockApis.postDeviceToken(...a),
  deleteDeviceToken: (...a: any[]) => mockApis.deleteDeviceToken(...a),
}));

const mockFriendsStore = {fetchFriendList: jest.fn(async () => {})};
jest.mock('../src/stores/friendsStore', () => ({
  get friendsStore() {
    return mockFriendsStore;
  },
}));

const mockChatStore = {unsubscribeFromMessages: jest.fn()};
jest.mock('@/stores/chatStore', () => ({
  get chatStore() {
    return mockChatStore;
  },
}));

const mockWebsocketStore = {disconnect: jest.fn()};
jest.mock('@/stores/websocketStore', () => ({
  get websocketStore() {
    return mockWebsocketStore;
  },
}));

const mockNotificationStore = {
  fetchNotifications: jest.fn(async () => {}),
  connectSSE: jest.fn(),
  disconnectSSE: jest.fn(),
  clearAll: jest.fn(),
};
jest.mock('@/stores/postNotificationStore', () => ({
  get postNotificationStore() {
    return mockNotificationStore;
  },
}));

const mockAppStateListeners: ((s: string) => void)[] = [];
jest.mock('react-native', () => ({
  Platform: {OS: 'ios'},
  AppState: {
    addEventListener: (_e: string, cb: (s: string) => void) => {
      mockAppStateListeners.push(cb);
      return {
        remove: () => {
          mockAppStateListeners.splice(mockAppStateListeners.indexOf(cb), 1);
        },
      };
    },
  },
}));

const mockNotifications = {
  getPermissionsAsync: jest.fn(async () => ({status: 'granted'})),
  requestPermissionsAsync: jest.fn(async () => ({status: 'granted'})),
  getDevicePushTokenAsync: jest.fn(async () => ({type: 'ios', data: 'apns-token'})),
};
jest.mock('expo-notifications', () => ({
  getPermissionsAsync: () => mockNotifications.getPermissionsAsync(),
  requestPermissionsAsync: () => mockNotifications.requestPermissionsAsync(),
  getDevicePushTokenAsync: () => mockNotifications.getDevicePushTokenAsync(),
}));
const mockDevice = {isDevice: true};
jest.mock('expo-device', () => ({
  get isDevice() {
    return mockDevice.isDevice;
  },
}));

import {AccountStore} from '../src/stores/accountStore';

const ME = {id: 7, imageUrl: '', firstName: '은정', lastName: '박'};

/** 생성자가 부르는 loadFromStorage가 끝날 때까지 기다린다 */
const fresh = async () => {
  const s = new AccountStore();
  await new Promise<void>(resolve => setImmediate(() => resolve()));
  await new Promise<void>(resolve => setImmediate(() => resolve()));
  return s;
};

beforeEach(() => {
  jest.clearAllMocks();
  Object.keys(store).forEach(k => delete store[k]);
  // 다른 테스트의 스토어가 남긴 재시도 구독이 섞이지 않도록 비운다
  mockAppStateListeners.length = 0;
  mockApis.getMyInfo.mockResolvedValue(ME);
});

describe('로그인', () => {
  it('토큰을 메모리와 저장소 양쪽에 남긴다', async () => {
    const s = await fresh();
    mockApis.postLogin.mockResolvedValue({accessToken: 'AT', refreshToken: 'RT'});
    s.loginId = 'a@b.c';
    s.password = 'pw';

    await expect(s.setLogin()).resolves.toBe(true);

    expect(s.accessToken).toBe('AT');
    expect(s.refreshToken).toBe('RT');
    expect(store.accessToken).toBe('AT');
    expect(store.refreshToken).toBe('RT');
    expect(store.userId).toBe('7');
  });

  it('userId는 내 정보 조회 결과에서 가져온다', async () => {
    const s = await fresh();
    mockApis.postLogin.mockResolvedValue({accessToken: 'AT'});

    await s.setLogin();

    expect(s.userId).toBe(7);
    expect(s.isLoggedIn).toBe(true);
  });

  it('로그인 직후 알림과 SSE를 붙인다', async () => {
    const s = await fresh();
    mockApis.postLogin.mockResolvedValue({accessToken: 'AT'});

    await s.setLogin();

    expect(mockNotificationStore.fetchNotifications).toHaveBeenCalled();
    expect(mockNotificationStore.connectSSE).toHaveBeenCalled();
  });

  it('알림 목록 조회가 실패해도 SSE는 붙인다', async () => {
    const s = await fresh();
    mockApis.postLogin.mockResolvedValue({accessToken: 'AT'});
    mockNotificationStore.fetchNotifications.mockRejectedValueOnce(new Error('500'));

    await expect(s.setLogin()).resolves.toBe(true);

    expect(mockNotificationStore.connectSSE).toHaveBeenCalled();
  });

  it('응답에 accessToken이 없으면 실패로 던진다', async () => {
    const s = await fresh();
    mockApis.postLogin.mockResolvedValue({});

    await expect(s.setLogin()).rejects.toThrow('로그인 응답이 올바르지 않습니다.');
    expect(store.accessToken).toBeUndefined();
  });

  it('내 정보를 못 불러오면 실패로 던진다', async () => {
    const s = await fresh();
    mockApis.postLogin.mockResolvedValue({accessToken: 'AT'});
    mockApis.getMyInfo.mockRejectedValue(new Error('500'));

    await expect(s.setLogin()).rejects.toThrow('사용자 정보를 불러올 수 없습니다.');
  });

  it('서버가 리프레시 토큰을 안 주면 저장하지 않는다', async () => {
    const s = await fresh();
    mockApis.postLogin.mockResolvedValue({accessToken: 'AT'});

    await s.setLogin();

    expect(store.refreshToken).toBeUndefined();
    expect(s.refreshToken).toBe('');
  });
});

describe('앱 시작 시 저장소 복원', () => {
  it('토큰이 있으면 복원하고 자동로그인한다', async () => {
    store.accessToken = 'AT';
    store.refreshToken = 'RT';
    store.userId = '7';

    const s = await fresh();

    expect(s.accessToken).toBe('AT');
    expect(s.userId).toBe(7);
    expect(s.isInitialized).toBe(true);
    expect(mockNotificationStore.connectSSE).toHaveBeenCalled();
  });

  it('토큰이 없으면 로그아웃 상태로 시작한다', async () => {
    const s = await fresh();

    expect(s.isLoggedIn).toBe(false);
    expect(s.isInitialized).toBe(true);
    expect(mockNotificationStore.connectSSE).not.toHaveBeenCalled();
  });

  it('토큰만 있고 userId가 없으면 복원하지 않는다', async () => {
    store.accessToken = 'AT';

    const s = await fresh();

    expect(s.isLoggedIn).toBe(false);
  });

  it('어떤 경로로 끝나든 isInitialized는 켜진다 (스플래시가 안 멈추도록)', async () => {
    mockAsyncStorage.getItem.mockRejectedValueOnce(new Error('storage broken'));

    const s = await fresh();

    expect(s.isInitialized).toBe(true);
  });
});

describe('자동로그인 실패', () => {
  it.each([
    ['403 (정지 등)', 403],
    ['404 (탈퇴 등)', 404],
  ])('서버가 %s로 거절하면 저장된 토큰을 지운다', async (_l, status) => {
    store.accessToken = 'AT';
    store.userId = '7';
    mockApis.getMyInfo.mockRejectedValue({response: {status}});

    const s = await fresh();

    expect(s.accessToken).toBe('');
    expect(s.userId).toBeNull();
    expect(store.accessToken).toBeUndefined();
  });

  it.each([
    ['응답 없음 (서버 꺼짐·네트워크)', {message: 'Network Error'}],
    ['5xx', {response: {status: 502}}],
  ])('%s이면 로그인 상태를 유지한다 (02:00~09:00 서버 정지에 로그아웃되지 않도록)', async (_l, error) => {
    store.accessToken = 'AT';
    store.userId = '7';
    mockApis.getMyInfo.mockRejectedValue(error);

    const s = await fresh();

    expect(s.isLoggedIn).toBe(true);
    expect(store.accessToken).toBe('AT');
    expect(mockNotificationStore.connectSSE).not.toHaveBeenCalled();
  });

  it('서버가 돌아온 뒤 앱이 다시 활성화되면 자동로그인을 다시 시도한다', async () => {
    store.accessToken = 'AT';
    store.userId = '7';
    mockApis.getMyInfo.mockRejectedValueOnce({message: 'Network Error'});
    await fresh();

    expect(mockAppStateListeners).toHaveLength(1);
    [...mockAppStateListeners].forEach(cb => cb('active'));
    for (let i = 0; i < 4; i++) {
      await new Promise<void>(resolve => setImmediate(() => resolve()));
    }

    expect(mockApis.getMyInfo).toHaveBeenCalledTimes(2);
    expect(mockNotificationStore.connectSSE).toHaveBeenCalled();
    expect(mockAppStateListeners).toHaveLength(0);
  });

  it('내 정보가 비어 있으면 정리한다', async () => {
    store.accessToken = 'AT';
    store.userId = '7';
    mockApis.getMyInfo.mockResolvedValue({id: 0} as any);

    const s = await fresh();

    expect(s.isLoggedIn).toBe(false);
  });
});

describe('탈퇴 계정 복구', () => {
  it.each([
    [true, true],
    [false, false],
    [undefined, false],
  ])('로그인 응답 accountRestored=%s → %s', async (restored, expected) => {
    mockApis.postLogin.mockResolvedValue({accessToken: 'AT', accountRestored: restored});
    const s = await fresh();

    await s.setLogin();

    expect(s.accountRestored).toBe(expected);
  });
});

const flush = async () => {
  for (let i = 0; i < 4; i++) {
    await new Promise<void>(resolve => setImmediate(() => resolve()));
  }
};

describe('푸시 디바이스 토큰 등록', () => {
  it('APNs 기기 토큰을 서버에 등록하고 저장해 둔다', async () => {
    mockApis.postLogin.mockResolvedValue({accessToken: 'AT', refreshToken: 'RT'});
    const s = await fresh();

    await s.setLogin();
    await flush();

    expect(mockApis.postDeviceToken).toHaveBeenCalledWith('apns-token');
    expect(store.fcmToken).toBe('apns-token');
  });

  it('알림 권한을 거절하면 등록하지 않는다', async () => {
    mockNotifications.getPermissionsAsync.mockResolvedValueOnce({status: 'undetermined'});
    mockNotifications.requestPermissionsAsync.mockResolvedValueOnce({status: 'denied'});
    mockApis.postLogin.mockResolvedValue({accessToken: 'AT'});
    const s = await fresh();

    await s.setLogin();
    await flush();

    expect(mockApis.postDeviceToken).not.toHaveBeenCalled();
  });

  it('시뮬레이터에서는 등록하지 않는다 (APNs 토큰이 없다)', async () => {
    mockDevice.isDevice = false;
    mockApis.postLogin.mockResolvedValue({accessToken: 'AT'});
    const s = await fresh();

    await s.setLogin();
    await flush();

    expect(mockApis.postDeviceToken).not.toHaveBeenCalled();
    mockDevice.isDevice = true;
  });

  it('토큰 발급이 실패해도 로그인은 성공한다 (푸시 entitlement 없음 등)', async () => {
    mockNotifications.getDevicePushTokenAsync.mockRejectedValueOnce(new Error('no aps-environment'));
    mockApis.postLogin.mockResolvedValue({accessToken: 'AT'});
    const s = await fresh();

    await expect(s.setLogin()).resolves.toBe(true);
  });

  it('APNs가 응답하지 않아도 로그인은 바로 끝난다 (실기기에서 로그인 화면이 멈추던 문제)', async () => {
    mockNotifications.getDevicePushTokenAsync.mockReturnValueOnce(new Promise(() => {}));
    mockApis.postLogin.mockResolvedValue({accessToken: 'AT'});
    const s = await fresh();

    await expect(s.setLogin()).resolves.toBe(true);
  });
});

describe('로그아웃', () => {
  const loggedIn = async () => {
    const s = await fresh();
    mockApis.postLogin.mockResolvedValue({accessToken: 'AT', refreshToken: 'RT'});
    await s.setLogin();
    jest.clearAllMocks();
    return s;
  };

  it('메모리와 저장소를 모두 비운다', async () => {
    const s = await loggedIn();

    await s.logout();

    expect(s.accessToken).toBe('');
    expect(s.refreshToken).toBe('');
    expect(s.userId).toBeNull();
    expect(s.isLoggedIn).toBe(false);
    expect(store.accessToken).toBeUndefined();
    expect(store.refreshToken).toBeUndefined();
    expect(store.userId).toBeUndefined();
  });

  it('실시간 연결을 모두 끊는다 (소켓·SSE)', async () => {
    const s = await loggedIn();

    await s.logout();

    expect(mockChatStore.unsubscribeFromMessages).toHaveBeenCalled();
    expect(mockWebsocketStore.disconnect).toHaveBeenCalled();
    expect(mockNotificationStore.disconnectSSE).toHaveBeenCalled();
    expect(mockNotificationStore.clearAll).toHaveBeenCalled();
  });

  it('다음 사용자에게 새지 않도록 개인정보를 비운다', async () => {
    const s = await loggedIn();
    s.userInfo.email = 'a@b.c';
    s.userProfile.profileMessage = '내 소개';

    await s.logout();

    expect(s.loginId).toBe('');
    expect(s.password).toBe('');
    expect(s.userInfo.email).toBe('');
    expect(s.userProfile.profileMessage).toBe('');
    expect(s.myInfo.id).toBe(0);
  });

  it('디바이스 토큰을 해제한다 (로그아웃 후 푸시가 계속 오지 않도록)', async () => {
    const s = await loggedIn();
    store.fcmToken = 'device-token';

    await s.logout();

    expect(mockApis.deleteDeviceToken).toHaveBeenCalledWith('device-token');
    expect(store.fcmToken).toBeUndefined();
  });

  it('디바이스 토큰 해제가 실패해도 로그아웃은 끝까지 간다', async () => {
    const s = await loggedIn();
    store.fcmToken = 'device-token';
    mockApis.deleteDeviceToken.mockRejectedValueOnce(new Error('500'));

    await s.logout();

    expect(s.accessToken).toBe('');
    expect(store.accessToken).toBeUndefined();
  });
});

describe('isLoggedIn', () => {
  it.each([
    ['둘 다 있으면 true', 'AT', 7, true],
    ['토큰만 있으면 false', 'AT', null, false],
    ['userId만 있으면 false', '', 7, false],
    ['둘 다 없으면 false', '', null, false],
  ])('%s', async (_l, token, uid, expected) => {
    const s = await fresh();
    s.accessToken = token as string;
    s.userId = uid as number | null;

    expect(s.isLoggedIn).toBe(expected);
  });
});

describe('프로필', () => {
  it('서버 필드명을 화면 필드명으로 옮긴다 (loginId→email, birthDay→birthday)', async () => {
    const s = await fresh();
    mockApis.getMyProfile.mockResolvedValue({
      userId: 7,
      loginId: 'a@b.c',
      firstName: '은정',
      lastName: '박',
      phoneNumber: '010',
      birthDay: '1999-01-01',
      profileImageUrl: 'u',
      profileMessage: 'm',
      profileLink: 'l',
    });

    await s.fetchMyProfile();

    expect(s.userInfo.email).toBe('a@b.c');
    expect(s.userInfo.birthday).toBe('1999-01-01');
    expect(s.userProfile.profileImageUrl).toBe('u');
  });

  it('서버가 필드를 빼먹어도 빈 문자열로 채운다 (undefined가 화면에 찍히지 않도록)', async () => {
    const s = await fresh();
    mockApis.getMyProfile.mockResolvedValue({});

    await s.fetchMyProfile();

    expect(s.userInfo).toEqual({
      firstName: '', lastName: '', email: '', phoneNumber: '', birthday: '',
    });
    expect(s.userId).toBeNull();
  });

  it('setLoginId는 이메일도 같이 맞춰 둔다 (가입 플로우가 이 값을 쓴다)', async () => {
    const s = await fresh();

    s.setLoginId('a@b.c');

    expect(s.loginId).toBe('a@b.c');
    expect(s.userInfo.email).toBe('a@b.c');
  });

  it('updateProfile은 프로필 세 필드를 갈아끼운다', async () => {
    const s = await fresh();

    s.updateProfile('img', 'msg', 'link');

    expect(s.userProfile).toEqual({
      profileImageUrl: 'img', profileMessage: 'msg', profileLink: 'link',
    });
  });
});

/**
 * axiosInstance1 토큰 갱신 인터셉터 회귀 테스트
 *
 * 401 → 리프레시 → 원래 요청 재시도. 동시에 401이 여러 개 터졌을 때
 * 리프레시가 한 번만 돌아야 하고(안 그러면 리프레시 토큰이 서로를 무효화한다),
 * 갱신에 실패하면 저장소까지 비워야 한다.
 */
const mockAsyncStorage = {
  setItem: jest.fn(() => Promise.resolve()),
  multiRemove: jest.fn(() => Promise.resolve()),
};
// getter로 감싼다 — jest.mock 팩토리는 아래 const 선언보다 먼저 실행된다(TDZ)
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  get default() {
    return mockAsyncStorage;
  },
}));

const mockAccountStore = {
  accessToken: 'old-access',
  refreshToken: 'refresh-1',
  userId: 7 as number | null,
};
jest.mock('../src/stores/accountStore', () => ({
  get accountStore() {
    return mockAccountStore;
  },
}));

const mockPostRefreshToken = jest.fn();
jest.mock('../src/apis/postRefreshToken', () => ({
  postRefreshToken: (...a: any[]) => mockPostRefreshToken(...a),
}));

import axiosInstance1 from '../src/apis/axiosInstance1';

/**
 * axios-mock-adapter를 새로 깔지 않고 어댑터만 갈아끼운다.
 * axios는 어댑터가 비-2xx에서 던지는 것을 기대하므로 settle도 여기서 한다.
 */
type Reply = {status: number; data?: any};
type Route = (config: any) => Reply;

let route: Route = () => ({status: 200, data: {}});
const requests: any[] = [];

const testAdapter = async (config: any) => {
  requests.push(config);
  const {status, data = {}} = route(config);
  const response = {
    data, status, statusText: String(status), headers: {}, config, request: {},
  };
  if (status >= 200 && status < 300) return response;
  const err: any = new Error(`Request failed with status code ${status}`);
  err.config = config;
  err.response = response;
  err.isAxiosError = true;
  throw err;
};

beforeEach(() => {
  jest.clearAllMocks();
  requests.length = 0;
  route = () => ({status: 200, data: {}});
  (axiosInstance1.defaults as any).adapter = testAdapter;
  mockAccountStore.accessToken = 'old-access';
  mockAccountStore.refreshToken = 'refresh-1';
  mockAccountStore.userId = 7;
});

describe('요청 인터셉터', () => {
  it('토큰이 있으면 Authorization 헤더를 붙인다', async () => {
    await axiosInstance1.get('/users/me');

    expect(requests[0].headers.Authorization).toBe('Bearer old-access');
  });

  it('토큰이 없으면 헤더를 붙이지 않는다', async () => {
    mockAccountStore.accessToken = '';

    await axiosInstance1.get('/public');

    expect(requests[0].headers.Authorization).toBeUndefined();
  });
});

describe('401 → 토큰 갱신 → 재시도', () => {
  it('새 토큰으로 원래 요청을 다시 보낸다', async () => {
    mockPostRefreshToken.mockResolvedValue({
      accessToken: 'new-access',
      refreshToken: 'refresh-2',
    });

    let call = 0;
    route = () => (++call === 1 ? {status: 401} : {status: 200, data: {id: 7}});

    const res = await axiosInstance1.get('/users/me');

    expect(res.data).toEqual({id: 7});
    expect(mockPostRefreshToken).toHaveBeenCalledWith('refresh-1');
    expect(call).toBe(2);
  });

  it('갱신된 토큰을 스토어와 저장소 양쪽에 반영한다', async () => {
    mockPostRefreshToken.mockResolvedValue({
      accessToken: 'new-access',
      refreshToken: 'refresh-2',
    });

    let call = 0;
    route = () => (++call === 1 ? {status: 401} : {status: 200});

    await axiosInstance1.get('/users/me');

    expect(mockAccountStore.accessToken).toBe('new-access');
    expect(mockAccountStore.refreshToken).toBe('refresh-2');
    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith('accessToken', 'new-access');
    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith('refreshToken', 'refresh-2');
  });

  it('서버가 새 리프레시 토큰을 안 주면 쓰던 것을 유지한다', async () => {
    mockPostRefreshToken.mockResolvedValue({accessToken: 'new-access'});

    let call = 0;
    route = () => (++call === 1 ? {status: 401} : {status: 200});

    await axiosInstance1.get('/users/me');

    expect(mockAccountStore.refreshToken).toBe('refresh-1');
  });

  it('재시도도 401이면 무한 루프에 빠지지 않고 실패로 끝난다', async () => {
    mockPostRefreshToken.mockResolvedValue({accessToken: 'new-access'});
    route = () => ({status: 401});

    await expect(axiosInstance1.get('/users/me')).rejects.toBeTruthy();
    expect(mockPostRefreshToken).toHaveBeenCalledTimes(1);
  });
});

describe('동시에 401이 여러 개 터진 경우', () => {
  it('리프레시는 한 번만 돌고 대기 중인 요청이 모두 살아난다', async () => {
    let resolveRefresh: (v: any) => void = () => {};
    mockPostRefreshToken.mockImplementation(
      () => new Promise(r => {resolveRefresh = r;}),
    );

    const seen: string[] = [];
    route = config => {
      const auth = String(config.headers.Authorization);
      if (auth === 'Bearer old-access') return {status: 401};
      seen.push(auth);
      return {status: 200};
    };

    const all = Promise.all([
      axiosInstance1.get('/items/1'),
      axiosInstance1.get('/items/2'),
      axiosInstance1.get('/items/3'),
    ]);

    await new Promise<void>(resolve => setImmediate(() => resolve()));
    resolveRefresh({accessToken: 'new-access', refreshToken: 'refresh-2'});
    await all;

    expect(mockPostRefreshToken).toHaveBeenCalledTimes(1);
    expect(seen).toHaveLength(3);
    expect(new Set(seen)).toEqual(new Set(['Bearer new-access']));
  });
});

describe('갱신 실패 = 로그아웃', () => {
  it('스토어와 저장소를 모두 비운다', async () => {
    mockPostRefreshToken.mockRejectedValue(new Error('refresh expired'));
    route = () => ({status: 401});

    await expect(axiosInstance1.get('/users/me')).rejects.toBeTruthy();

    expect(mockAccountStore.accessToken).toBe('');
    expect(mockAccountStore.refreshToken).toBe('');
    expect(mockAccountStore.userId).toBeNull();
    expect(mockAsyncStorage.multiRemove).toHaveBeenCalledWith([
      'accessToken',
      'refreshToken',
      'userId',
    ]);
  });

  it('리프레시 토큰 자체가 없으면 갱신을 시도조차 하지 않는다', async () => {
    mockAccountStore.refreshToken = '';
    route = () => ({status: 401});

    await expect(axiosInstance1.get('/users/me')).rejects.toBeTruthy();
    expect(mockPostRefreshToken).not.toHaveBeenCalled();
  });
});

describe('갱신을 건너뛰는 URL', () => {
  it.each([
    '/users/sign-in',
    '/users/refresh',
    '/users/password-reset/email',
    '/users/password-reset',
    '/users/verifications/email/verify',
  ])('%s 의 401은 그대로 화면에 올린다', async url => {
    route = () => ({status: 401, data: {error: 'bad credentials'}});

    await expect(axiosInstance1.post(url, {})).rejects.toMatchObject({
      response: {status: 401},
    });
    expect(mockPostRefreshToken).not.toHaveBeenCalled();
  });
});

describe('401이 아닌 에러', () => {
  it.each([400, 403, 404, 429, 500])('%s는 갱신하지 않고 그대로 던진다', async status => {
    route = () => ({status});

    await expect(axiosInstance1.get('/x')).rejects.toMatchObject({
      response: {status},
    });
    expect(mockPostRefreshToken).not.toHaveBeenCalled();
  });
});

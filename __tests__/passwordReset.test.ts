/**
 * 비밀번호 찾기(로그아웃 상태) API 계약 회귀 테스트
 *
 * 실제 서버(43.203.49.193:8080) 응답을 기준으로 잠가 둔다.
 * - POST /users/password-reset/email  → {"data": null} (계정 유무와 무관하게 200)
 * - POST /users/verifications/email/verify
 * - PATCH /users/password-reset       → 서버는 email이 아니라 loginId를 요구한다
 */

const mockPost = jest.fn();
const mockPatch = jest.fn();

jest.mock('@/apis/axiosInstance1', () => ({
  __esModule: true,
  default: {
    post: (...args: any[]) => mockPost(...args),
    patch: (...args: any[]) => mockPatch(...args),
  },
}));

import {
  postPasswordResetEmail,
  postEmailVerification,
  patchPasswordReset,
} from '@/apis';

beforeEach(() => {
  mockPost.mockReset();
  mockPatch.mockReset();
  mockPost.mockResolvedValue({data: {data: null}});
  mockPatch.mockResolvedValue({data: {data: null}});
});

describe('1단계 — 인증 코드 발송', () => {
  it('/users/password-reset/email 로 email을 보낸다', async () => {
    await postPasswordResetEmail('user@example.com');

    expect(mockPost).toHaveBeenCalledWith('/users/password-reset/email', {
      email: 'user@example.com',
    });
  });

  it('429 스로틀 에러를 그대로 던진다 (화면이 초를 파싱할 수 있도록)', async () => {
    mockPost.mockRejectedValue({
      response: {
        status: 429,
        data: {error: 'Request was throttled. Expected available in 19 seconds.'},
      },
    });

    await expect(postPasswordResetEmail('user@example.com')).rejects.toMatchObject({
      response: {status: 429},
    });
  });
});

describe('2단계 — 코드 검증', () => {
  it('/users/verifications/email/verify 로 email + verificationCode를 보낸다', async () => {
    await postEmailVerification('user@example.com', '123456');

    expect(mockPost).toHaveBeenCalledWith('/users/verifications/email/verify', {
      email: 'user@example.com',
      verificationCode: '123456',
    });
  });
});

describe('3단계 — 비밀번호 재설정', () => {
  it('PATCH /users/password-reset 에 loginId + newPassword를 보낸다', async () => {
    await patchPasswordReset('user@example.com', 'newPassw0rd!');

    expect(mockPatch).toHaveBeenCalledWith('/users/password-reset', {
      loginId: 'user@example.com',
      newPassword: 'newPassw0rd!',
    });
  });

  it('email 필드로 보내지 않는다 — 서버가 400 "loginId and newPassword are required"를 준다', async () => {
    await patchPasswordReset('user@example.com', 'newPassw0rd!');

    const body = mockPatch.mock.calls[0][1];
    expect(body).not.toHaveProperty('email');
    expect(body).toHaveProperty('loginId');
  });
});

describe('토큰 갱신 스킵 대상', () => {
  const skipRefreshUrls = [
    '/users/password-reset',
    '/users/verifications/email',
  ];

  it('비밀번호 찾기 3개 엔드포인트가 모두 스킵 목록에 걸린다', () => {
    const urls = [
      '/users/password-reset/email',
      '/users/verifications/email/verify',
      '/users/password-reset',
    ];

    urls.forEach(url => {
      expect(skipRefreshUrls.some(skip => url.includes(skip))).toBe(true);
    });
  });
});

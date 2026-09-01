import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

/**
 * 비밀번호 재설정 API
 * - PATCH /users/password-reset
 * - POST /users/verifications/email/verify 로 코드 검증에 성공한 뒤 10분 이내에 호출해야 한다
 * - 서버는 email이 아니라 loginId 필드를 요구한다 (이 앱의 loginId == 이메일)
 * - 인증 없이 호출하는 API (Authorization 불필요)
 */
export const patchPasswordReset = async (
  loginId: string,
  newPassword: string,
) => {
  const response = await axiosInstance1.patch(API.PASSWORD_RESET, {
    loginId,
    newPassword,
  });
  return response.data;
};

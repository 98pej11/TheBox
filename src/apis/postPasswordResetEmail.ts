import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

/**
 * 비밀번호 재설정 인증 코드 발송 API
 * - POST /users/password-reset/email
 * - 계정 존재 여부와 무관하게 항상 200 (계정 노출 방지)
 * - 실제 계정이 있을 때만 해당 이메일로 인증 코드가 발송된다
 * - 인증 없이 호출하는 API (Authorization 불필요)
 * - 서버 throttle 있음: 짧은 간격 재요청 시 429
 */
export const postPasswordResetEmail = async (email: string) => {
  const response = await axiosInstance1.post(API.PASSWORD_RESET_SEND_EMAIL, {
    email,
  });
  return response.data;
};

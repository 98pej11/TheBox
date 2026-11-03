import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

/**
 * 비밀번호 변경 API
 * - PATCH /users/me/password
 * - 현재 비밀번호 확인 → 새 비밀번호 설정
 * - 성공 시 이 계정의 다른 모든 기기 refresh token 무효화 (다른 기기 재로그인 필요)
 * - Authorization 헤더 필수
 */
export const patchPassword = async (
  currentPassword: string,
  newPassword: string,
) => {
  const response = await axiosInstance1.patch(API.UPDATE_PASSWORD, {
    currentPassword,
    newPassword,
  });
  return response.data;
};

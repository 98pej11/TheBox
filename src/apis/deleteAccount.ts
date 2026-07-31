import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

/**
 * 회원 탈퇴 API
 * - DELETE /users/me
 * - 비밀번호 재확인 필수 (본인 확인)
 * - 성공 시 계정 비활성화(소프트 삭제): 게시물 소프트 삭제, 친구/초대 링크 정리,
 *   채팅방 참여 비활성화, 디바이스 토큰 비활성화
 * - Authorization 헤더 필수
 * @param password 현재 비밀번호 (재확인용)
 */
export const deleteAccount = async (password: string) => {
  // axios delete는 요청 바디를 config.data 로 전달한다
  const response = await axiosInstance1.delete(API.DELETE_ME, {
    data: {password},
  });
  return response.data;
};

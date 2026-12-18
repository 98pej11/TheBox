import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

/**
 * 차단 해제 — 친구로 돌아가지 않는다. 다시 친구가 되려면 새 초대 링크가 필요하다
 * - DELETE /friends/blocks/{userId}
 * - 404 BLOCK_NOT_FOUND: 차단 기록이 없음 (이미 해제한 경우 포함)
 */
export const deleteBlock = async (userId: number) => {
  const response = await axiosInstance1.delete(API.DELETE_BLOCK(userId));
  return response.data;
};

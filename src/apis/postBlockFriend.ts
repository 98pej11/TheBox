import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

/**
 * 친구 차단 — 서버가 친구 관계를 양쪽 다 끊고 친구 슬롯을 비운다. 상대에게 알리지 않는다
 * - POST /friends/{friendId}/block → 201 {data: {blockedUserId}}
 * - 404 NOT_FRIEND: 친구가 아님 (자기 자신, 이미 차단한 회원 포함)
 */
export const postBlockFriend = async (friendId: number) => {
  const response = await axiosInstance1.post(API.BLOCK_FRIEND(friendId));
  return response.data.data;
};

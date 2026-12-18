import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export interface BlockedUser {
  userId: number;
  firstName: string;
  lastName: string;
  // 사진이 없으면 빈 문자열
  imageUrl: string;
  blockedAt: string;
}

// 차단한 회원 목록 — 최근에 차단한 순, 페이지 없음. 이름·사진은 지금 프로필 기준
export const getBlocks = async (): Promise<BlockedUser[]> => {
  const response = await axiosInstance1.get(API.GET_BLOCKS);
  return response.data.data ?? [];
};

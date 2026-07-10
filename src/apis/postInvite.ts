import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

// 활성 토큰은 사용자당 1개 — 새로 만들면 기존 토큰이 대체되고 3분 후 만료된다
interface InviteResponse {
  data: {
    token: string;
  };
}

export const postInvite = async (): Promise<InviteResponse> => {
  const response = await axiosInstance1.post(API.POST_INVITE);
  return response.data;
};

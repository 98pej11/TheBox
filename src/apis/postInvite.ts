import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

interface InviteResponse {
  data: {
    url: string;
  };
}

export const postInvite = async (): Promise<InviteResponse> => {
  const response = await axiosInstance1.post(API.POST_INVITE);
  return response.data;
};

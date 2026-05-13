import axiosInstance1 from './axiosInstance1';

interface InviteResponse {
  data: {
    url: string;
  };
}

export const postInvite = async (): Promise<InviteResponse> => {
  const response = await axiosInstance1.post('/friends/invite');
  return response.data;
};

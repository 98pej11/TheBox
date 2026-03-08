import axiosInstance2 from './axiosInstance2';

interface InviteResponse {
  data: {
    url: string;
  };
}

export const postInvite = async (): Promise<InviteResponse> => {
  const response = await axiosInstance2.post('/invite');
  return response.data;
};

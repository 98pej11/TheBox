import axiosInstance1 from './axiosInstance1';

export const postEmailCode = async (email: string) => {
  const response = await axiosInstance1.post(`/verifications/email`, {email});
  return response.data;
};

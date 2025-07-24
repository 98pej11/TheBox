import axiosInstance2 from './axiosInstance2';

export const getMyInfo = async () => {
  const response = await axiosInstance2.get(`/users/me`);
  return response.data.data;
};

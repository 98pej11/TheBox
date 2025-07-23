import axiosInstance2 from './axiosInstance2';

export const getMyInfo = async () => {
  const response = await axiosInstance2.get(`/users/me`);
  console.log(response.data.data);
  return response.data.data;
};

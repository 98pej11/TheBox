import axiosInstance1 from './axiosInstance1';

export const getMyProfile = async () => {
  const response = await axiosInstance1.get(`/users/me`);
  console.log(response);
  return response.data.data;
};

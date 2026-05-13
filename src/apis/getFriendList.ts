import axiosInstance1 from './axiosInstance1';

export const getFriendList = async () => {
  const response = await axiosInstance1.get(`/friends/`);
  return response.data.data;
};

import axiosInstance1 from './axiosInstance1';

export const getFriendProfile = async (id: number) => {
  const response = await axiosInstance1.get(`/friends/${id}/profile`);
  return response.data.data;
};

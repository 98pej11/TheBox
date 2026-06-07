import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getFriendProfile = async (id: number) => {
  const response = await axiosInstance1.get(API.GET_FRIEND_PROFILE(id));
  return response.data.data;
};

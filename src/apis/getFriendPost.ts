import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getFriendPost = async (id: number) => {
  const response = await axiosInstance1.get(API.GET_FRIEND_POSTS(id));

  return response.data;
};

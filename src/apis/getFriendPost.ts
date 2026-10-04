import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getFriendPost = async (id: number, cursor?: string | null) => {
  const response = await axiosInstance1.get(API.GET_FRIEND_POSTS(id), {
    params: cursor ? {cursor} : undefined,
  });
  return response.data.data;
};

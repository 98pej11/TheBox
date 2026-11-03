import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getPostDeleted = async (cursor?: string | null) => {
  const response = await axiosInstance1.get(API.GET_DELETED_POSTS, {
    params: cursor ? {cursor} : undefined,
  });
  return response.data.data;
};

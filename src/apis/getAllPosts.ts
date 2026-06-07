import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getAllPosts = async () => {
  const response = await axiosInstance1.get(API.GET_ALL_POSTS);

  return response.data;
};

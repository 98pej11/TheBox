import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const deleteSoftPost = async (postId: number) => {
  const response = await axiosInstance1.delete(API.SOFT_DELETE_POST(postId));
  return response.data;
};

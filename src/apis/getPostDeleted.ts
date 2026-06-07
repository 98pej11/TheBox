import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getPostDeleted = async () => {
  const response = await axiosInstance1.get(API.GET_DELETED_POSTS);
  console.log(response);
  return response.data.data;
};

import axiosInstance1 from './axiosInstance1';
import axios, {AxiosError} from 'axios';

export const getAllPosts = async () => {
  const response = await axiosInstance1.get(`/posts/all`);

  return response.data;
};

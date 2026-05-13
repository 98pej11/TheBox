import {accountStore} from '../stores/accountStore';
import axiosInstance1 from './axiosInstance1';
import axios, {AxiosError} from 'axios';

export const getFriendPost = async (id: number) => {
  const response = await axiosInstance1.get(`/posts/my-page/friends/${id}`);

  return response.data;
};

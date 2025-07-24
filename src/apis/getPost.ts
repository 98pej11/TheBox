import {accountStore} from '../stores/accountStore';
import axiosInstance1 from './axiosInstance1';
import axios, {AxiosError} from 'axios';

export const getPost = async (tab: string) => {
  const response = await axiosInstance1.get(`/posts/?tab=${tab}`);

  return response.data.data;
};

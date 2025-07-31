import {accountStore} from '../stores/accountStore';
import axiosInstance1 from './axiosInstance1';
import axios, {AxiosError} from 'axios';

export const getPost = async (tab: string) => {
  const response = await axiosInstance1.get(`my-page/posts/?tab=${tab}`);

  console.log(response);
  return response.data.data;
};

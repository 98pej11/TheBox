import {accountStore} from '../stores/accountStore';
import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getPost = async (tab: string) => {
  try {
    const response = await axiosInstance1.get(API.GET_MY_POSTS(tab));
    return response.data.data;
  } catch (error: any) {
    throw error;
  }
};

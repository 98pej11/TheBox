import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const deleteFriend = async (id: number) => {
  const response = await axiosInstance1.delete(API.DELETE_FRIEND(id));
  return response.data;
};

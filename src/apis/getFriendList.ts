import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getFriendList = async () => {
  const response = await axiosInstance1.get(API.GET_FRIENDS);
  return response.data.data;
};

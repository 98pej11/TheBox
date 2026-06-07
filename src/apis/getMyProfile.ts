import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getMyProfile = async () => {
  const response = await axiosInstance1.get(API.GET_ME);
  console.log(response);
  return response.data.data;
};

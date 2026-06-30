import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const postDeviceToken = async (token: string) => {
  const response = await axiosInstance1.post(API.POST_DEVICE_TOKEN, {
    token,
    platform: 'IOS',
  });
  return response.data;
};

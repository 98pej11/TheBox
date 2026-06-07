import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const deleteDeviceToken = async (token: string) => {
  const response = await axiosInstance1.delete(API.DELETE_DEVICE_TOKEN, {
    data: {token},
  });
  return response.data;
};

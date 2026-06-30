import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const postLogin = async (loginId: string, password: string) => {
  const response = await axiosInstance1.post(API.SIGN_IN, {
    loginId,
    password,
  });
  return response.data.data;
};

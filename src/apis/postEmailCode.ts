import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const postEmailCode = async (email: string) => {
  const response = await axiosInstance1.post(API.EMAIL_VERIFICATION_SEND, {email});
  return response.data;
};

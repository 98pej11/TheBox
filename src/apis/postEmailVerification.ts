import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const postEmailVerification = async (
  email: string,
  verificationCode: string,
) => {
  const response = await axiosInstance1.post(API.EMAIL_VERIFICATION_CONFIRM, {
    email,
    verificationCode,
  });
  return response.data;
};

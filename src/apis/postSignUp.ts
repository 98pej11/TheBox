import axiosInstance1 from './axiosInstance1';
import {UserInfo} from '../types/accountTypes';
import {API} from './apiEndpoints';

export const postSignUp = async (
  loginId: string,
  password: string,
  userInfo: UserInfo,
) => {
  const response = await axiosInstance1.post(API.SIGN_UP, {
    loginId,
    password,
    userInfo,
  });
  return response.data;
};

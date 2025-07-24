import axiosInstance1 from './axiosInstance1';
import {UserInfo} from '../types/accountTypes';

export const postSignUp = async (
  loginId: string,
  password: string,
  userInfo: UserInfo,
) => {
  const response = await axiosInstance1.post(`/users/sign-up`, {
    loginId,
    password,
    userInfo,
  });
  return response.data;
};

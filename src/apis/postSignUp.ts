import axiosInstance1 from './axiosInstance1';
import {UserInfo} from '../types/accountTypes';
import {API} from './apiEndpoints';

// 서버는 flat 구조 + termsAgreed(true 필수)를 요구한다 — userInfo 중첩 금지
export const postSignUp = async (
  loginId: string,
  password: string,
  userInfo: UserInfo,
) => {
  const response = await axiosInstance1.post(API.SIGN_UP, {
    loginId,
    password,
    firstName: userInfo.firstName,
    lastName: userInfo.lastName,
    phoneNumber: userInfo.phoneNumber,
    birthDay: userInfo.birthday,
    termsAgreed: true,
  });
  return response.data;
};

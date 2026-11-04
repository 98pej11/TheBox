import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const postLogin = async (loginId: string, password: string) => {
  // 서버가 응답 없이 멈추면 사용자가 무한정 기다리므로 로그인만 제한 시간을 둔다
  const response = await axiosInstance1.post(
    API.SIGN_IN,
    {
      loginId,
      password,
    },
    {timeout: 10000},
  );
  return response.data.data;
};

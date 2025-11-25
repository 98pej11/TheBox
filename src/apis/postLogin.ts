import axios from 'axios';

const API_BASE_URL = 'http://ec2-54-180-103-157.ap-northeast-2.compute.amazonaws.com:8080';

export const postLogin = async (loginId: string, password: string) => {
  console.log('🔑 [로그인 API] URL:', `${API_BASE_URL}/users/sign-in`);
  const response = await axios.post(`${API_BASE_URL}/users/sign-in`, {
    loginId,
    password,
  });
  console.log('🔑 [로그인 API] 응답 받음');
  return response.data.data;
};

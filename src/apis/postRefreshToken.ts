import axios from 'axios';

const API_BASE_URL =
  'http://ec2-16-184-17-55.ap-northeast-2.compute.amazonaws.com:8080';

/**
 * refreshToken으로 새로운 accessToken 요청
 * @param refreshToken 리프레시 토큰
 */
export const postRefreshToken = async (refreshToken: string) => {
  const response = await axios.post(`${API_BASE_URL}/users/refresh`, {
    refreshToken,
  });
  return response.data.data;
};

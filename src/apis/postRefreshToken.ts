import axios from 'axios';

const plainAxios = axios.create({
  baseURL: 'http://43.203.49.193:8080',
  headers: {'Content-Type': 'application/json'},
});

export const postRefreshToken = async (refreshToken: string) => {
  const response = await plainAxios.post('/users/refresh', {refreshToken});
  return response.data.data;
};

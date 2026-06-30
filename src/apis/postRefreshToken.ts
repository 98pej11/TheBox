import axios from 'axios';
import {API} from './apiEndpoints';

const plainAxios = axios.create({
  baseURL: 'http://43.203.49.193:8080',
  headers: {'Content-Type': 'application/json'},
});

export const postRefreshToken = async (refreshToken: string) => {
  const response = await plainAxios.post(API.REFRESH_TOKEN, {refreshToken});
  return response.data.data;
};

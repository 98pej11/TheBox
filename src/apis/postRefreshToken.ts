import axios from 'axios';
import {API, API_BASE_URL} from './apiEndpoints';

const plainAxios = axios.create({
  baseURL: API_BASE_URL,
  headers: {'Content-Type': 'application/json'},
});

export const postRefreshToken = async (refreshToken: string) => {
  const response = await plainAxios.post(API.REFRESH_TOKEN, {refreshToken});
  return response.data.data;
};

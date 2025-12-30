import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {accountStore} from '../stores/accountStore';
import {postRefreshToken} from './postRefreshToken';
import {runInAction} from 'mobx';

let isRefreshing = false;
let failedQueue: Array<{resolve: (value?: unknown) => void; reject: (reason?: any) => void}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

const axiosInstance2 = axios.create({
  baseURL:
    'http://ec2-16-184-17-55.ap-northeast-2.compute.amazonaws.com:8080', // 서버 2
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance2.interceptors.request.use(config => {
  const token = accountStore.accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosInstance2.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({resolve, reject});
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axiosInstance2(originalRequest);
        }).catch(err => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = accountStore.refreshToken;

      if (!refreshToken) {
        console.warn('⚠️ refreshToken 없음');
        isRefreshing = false;
        return Promise.reject(error);
      }

      try {
        console.log('🔄 토큰 갱신 시도 (서버2)...');
        const response = await postRefreshToken(refreshToken);
        const newAccessToken = response.accessToken;
        const newRefreshToken = response.refreshToken || refreshToken;

        runInAction(() => {
          accountStore.accessToken = newAccessToken;
          accountStore.refreshToken = newRefreshToken;
        });

        await AsyncStorage.setItem('accessToken', newAccessToken);
        await AsyncStorage.setItem('refreshToken', newRefreshToken);

        console.log('✅ 토큰 갱신 성공 (서버2)');
        processQueue(null, newAccessToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosInstance2(originalRequest);
      } catch (refreshError) {
        console.error('❌ 토큰 갱신 실패 (서버2):', refreshError);
        processQueue(refreshError, null);

        runInAction(() => {
          accountStore.accessToken = '';
          accountStore.refreshToken = '';
          accountStore.userId = null;
        });
        await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'userId']);

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance2;

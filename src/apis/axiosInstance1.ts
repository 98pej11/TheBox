import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {accountStore} from '../stores/accountStore';
import {postRefreshToken} from './postRefreshToken';
import {API_BASE_URL} from './apiEndpoints';
import {runInAction} from 'mobx';

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: any) => void;
}> = [];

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

const axiosInstance1 = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance1.interceptors.request.use(
  config => {
    const token = accountStore.accessToken;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  error => {
    return Promise.reject(error);
  },
);

// 토큰 갱신을 건너뛸 URL 목록 (로그인, 회원가입 등)
const skipRefreshUrls = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/auth/send-code',
  '/api/auth/verify-code',
  '/users/sign-in',
  '/users/refresh',
  // 로그아웃 상태에서 호출하는 비밀번호 찾기/이메일 인증 API
  '/users/password-reset',
  '/users/verifications/email',
];

axiosInstance1.interceptors.response.use(
  response => {
    return response;
  },
  async error => {
    const originalRequest = error.config;
    const requestUrl = originalRequest?.url || '';

    // 로그인/회원가입 관련 API는 토큰 갱신 건너뛰기
    const shouldSkipRefresh = skipRefreshUrls.some(url => requestUrl.includes(url));

    // 401 에러이고, 아직 재시도하지 않은 경우 (단, 로그인 관련 API 제외)
    if (error.response?.status === 401 && !originalRequest._retry && !shouldSkipRefresh) {
      if (isRefreshing) {
        // 이미 토큰 갱신 중이면 큐에 추가
        return new Promise((resolve, reject) => {
          failedQueue.push({resolve, reject});
        })
          .then(token => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return axiosInstance1(originalRequest);
          })
          .catch(err => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = accountStore.refreshToken;

      if (!refreshToken) {
        isRefreshing = false;
        return Promise.reject(error);
      }

      try {
        const response = await postRefreshToken(refreshToken);
        const newAccessToken = response.accessToken;
        const newRefreshToken = response.refreshToken || refreshToken;

        // 토큰 업데이트
        runInAction(() => {
          accountStore.accessToken = newAccessToken;
          accountStore.refreshToken = newRefreshToken;
        });

        await AsyncStorage.setItem('accessToken', newAccessToken);
        await AsyncStorage.setItem('refreshToken', newRefreshToken);

        // 대기 중인 요청들 처리
        processQueue(null, newAccessToken);

        // 원래 요청 재시도
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosInstance1(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);

        // 토큰 갱신 실패 시 로그아웃 처리
        runInAction(() => {
          accountStore.accessToken = '';
          accountStore.refreshToken = '';
          accountStore.userId = null;
        });
        await AsyncStorage.multiRemove([
          'accessToken',
          'refreshToken',
          'userId',
        ]);

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance1;

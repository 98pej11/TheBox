import axios from 'axios';
import {accountStore} from '../stores/accountStore'; // accessToken을 가져오는 부분

const axiosInstance1 = axios.create({
  baseURL: 'http://43.203.49.193:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// 🛠️ 요청 인터셉터 (API 요청 로그 출력)
axiosInstance1.interceptors.request.use(
  config => {
    const token = accountStore.accessToken;

    console.log('🔍 [인터셉터] URL:', config.url);
    console.log('🔍 [인터셉터] Method:', config.method);
    console.log('🔍 [인터셉터] Token 존재:', !!token);
    console.log('🔍 [인터셉터] Token 길이:', token?.length);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log(
        '✅ Authorization 헤더 설정 완료:',
        config.headers.Authorization.substring(0, 50) + '...',
      );
      console.log('📡 최종 Authorization 헤더:', config.headers.Authorization);
    } else {
      console.warn('⚠️ Authorization 토큰 없음! 헤더에 추가하지 않음');
    }

    console.log('📡 모든 헤더:', JSON.stringify(config.headers, null, 2));

    return config;
  },
  error => {
    console.error('❌ 요청 인터셉터 오류:', error);
    return Promise.reject(error);
  },
);

axiosInstance1.interceptors.response.use(
  response => {
    // console.log('✅ [API 응답 성공]:', response);
    return response;
  },
  async error => {
    // console.error('❌ [API 요청 오류]:', error);

    const originalRequest = error.config;

    // 401 에러이고, 아직 재시도하지 않은 경우
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // refreshToken 관련 코드 삭제

      // console.warn('⚠️ 401 에러 발생, refreshToken 사용 안 함');

      // refreshToken이 없으면 그냥 에러 반환
      return Promise.reject(error);
    }

    // if (error.response) {
    //   console.error('📌 서버 응답 상태:', error.response.status);
    //   console.error('📌 서버 응답 데이터:', error.response.data);
    //   console.error('📌 응답 헤더:', error.response.headers);
    // } else if (error.request) {
    //   console.error('📌 요청은 갔지만 응답 없음:', error.request);
    // } else {
    //   console.error('📌 요청 설정 오류:', error.message);
    // }

    return Promise.reject(error);
  },
);

export default axiosInstance1;

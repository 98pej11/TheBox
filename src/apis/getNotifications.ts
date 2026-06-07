import axiosInstance1 from './axiosInstance1';
import {NotificationsResponse} from '../types/notificationTypes';
import {API} from './apiEndpoints';

/**
 * 알림 목록 조회 API
 * - 포트 8000 사용
 * - 최대 30일 이내의 게시물 반응 알림 조회
 * - Authorization 헤더 필수
 */
export const getNotifications = async (): Promise<NotificationsResponse> => {
  console.log('들어옴?');
  const response = await axiosInstance1.get<NotificationsResponse>(
    API.GET_NOTIFICATIONS,
  );
  console.log(response);
  return response.data;
};

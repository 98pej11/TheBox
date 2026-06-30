import axiosInstance1 from './axiosInstance1';
import {NotificationsResponse} from '../types/notificationTypes';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, DUMMY_NOTIFICATIONS} from './dummyData';

/**
 * 알림 목록 조회 API
 * - 포트 8000 사용
 * - 최대 30일 이내의 게시물 반응 알림 조회
 * - Authorization 헤더 필수
 */
export const getNotifications = async (): Promise<NotificationsResponse> => {
  try {
    const response = await axiosInstance1.get<NotificationsResponse>(
      API.GET_NOTIFICATIONS,
    );
    const data = response.data;
    if (USE_DUMMY_DATA && (!data?.data || data.data.length === 0)) {
      return DUMMY_NOTIFICATIONS;
    }
    return data;
  } catch {
    if (USE_DUMMY_DATA) return DUMMY_NOTIFICATIONS;
    throw new Error('getNotifications failed');
  }
};

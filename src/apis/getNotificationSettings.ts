import axiosInstance1 from './axiosInstance1';
import {NotificationSettings} from '../types/notificationTypes';
import {API} from './apiEndpoints';

/**
 * 알림 설정 조회 API
 * - GET /notifications/settings
 * - Authorization 헤더 필수
 */
export const getNotificationSettings = async (): Promise<NotificationSettings> => {
  const response = await axiosInstance1.get(API.NOTIFICATION_SETTINGS);
  return response.data.data;
};

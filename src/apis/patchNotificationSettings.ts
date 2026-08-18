import axiosInstance1 from './axiosInstance1';
import {NotificationSettings} from '../types/notificationTypes';
import {API} from './apiEndpoints';

/**
 * 알림 설정 변경 API
 * - PATCH /notifications/settings
 * - 보낸 필드만 갱신되고 나머지는 기존 값 유지 (partial update)
 * - Authorization 헤더 필수
 */
export const patchNotificationSettings = async (
  settings: Partial<NotificationSettings>,
): Promise<NotificationSettings> => {
  const response = await axiosInstance1.patch(
    API.NOTIFICATION_SETTINGS,
    settings,
  );
  return response.data.data;
};

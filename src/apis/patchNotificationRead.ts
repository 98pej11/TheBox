import axiosInstance1 from './axiosInstance1';
import {MarkNotificationReadResponse} from '../types/notificationTypes';
import {API} from './apiEndpoints';

/**
 * 알림 읽음 처리 API
 * - 포트 8000 사용
 * - 특정 그룹(groupId)의 알림을 읽음 처리
 * - Authorization 헤더 필수
 * @param groupId 알림 그룹 ID
 */
export const patchNotificationRead = async (
  groupId: string,
): Promise<MarkNotificationReadResponse> => {
  const response = await axiosInstance1.patch<MarkNotificationReadResponse>(
    API.PATCH_NOTIFICATION_READ(groupId),
  );
  return response.data;
};

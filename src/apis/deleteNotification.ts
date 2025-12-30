import axiosInstance1 from './axiosInstance1';
import {DeleteNotificationResponse} from '../types/notificationTypes';

/**
 * 알림 삭제 API
 * - 포트 8000 사용
 * - 특정 그룹(groupId)의 알림을 삭제
 * - Authorization 헤더 필수
 * @param groupId 알림 그룹 ID
 */
export const deleteNotification = async (
  groupId: string,
): Promise<DeleteNotificationResponse> => {
  const response = await axiosInstance1.delete<DeleteNotificationResponse>(
    `/notifications/${groupId}`,
  );
  return response.data;
};

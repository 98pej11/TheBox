import axiosInstance1 from './axiosInstance1';
import {MarkNotificationReadResponse} from '../types/notificationTypes';

/**
 * 알림 읽음 처리 API
 * - 포트 8000 사용
 * - 특정 게시물(postId)과 관련된 읽지 않은 알림을 모두 읽음 처리
 * - Authorization 헤더 필수
 * @param postId 게시물 ID
 */
export const patchNotificationRead = async (
  postId: number,
): Promise<MarkNotificationReadResponse> => {
  const response = await axiosInstance1.patch<MarkNotificationReadResponse>(
    `/notifications/${postId}/read`,
  );
  return response.data;
};

import {makeAutoObservable, runInAction} from 'mobx';
import {Notification, SSENotification, SSEPostReactionPayload, SSEPostTagPayload} from '../types/notificationTypes';
import {getNotifications, patchNotificationRead, deleteNotification as deleteNotificationAPI} from '@/apis';
import {notificationSSE} from '../services/notificationSSE';
import {sseNotificationToastStore} from './sseNotificationToastStore';

/**
 * 알림 관리 Store
 * - GET /notifications API로 알림 목록 로드
 * - groupId별 알림 관리
 * - 읽음/안읽음 상태 관리
 * - SSE 실시간 업데이트
 */
class PostNotificationStore {
  notifications: Notification[] = [];
  isLoading: boolean = false;
  error: string | null = null;
  isSSEConnected: boolean = false;

  constructor() {
    makeAutoObservable(this);
  }

  /**
   * 알림 목록 조회 (앱 접속 시 호출)
   */
  fetchNotifications = async () => {
    this.isLoading = true;
    this.error = null;

    try {
      const response = await getNotifications();

      runInAction(() => {
        this.notifications = response.data;
        this.isLoading = false;
      });
    } catch (err: any) {
      runInAction(() => {
        this.isLoading = false;
        this.error = err?.message || '알림을 불러오는데 실패했습니다.';
      });
    }
  };

  /**
   * 특정 groupId의 알림을 읽음 처리 (API 호출 + 로컬 상태 업데이트)
   * @param groupId 알림 그룹 ID
   */
  markAsRead = async (groupId: string) => {
    try {
      const response = await patchNotificationRead(groupId);

      runInAction(() => {
        const notification = this.notifications.find(n => n.groupId === groupId);
        if (notification) {
          notification.isRead = true;
        }
      });

      return response;
    } catch (error: any) {
      throw error;
    }
  };

  /**
   * 안읽은 알림 개수 반환
   */
  get unreadCount(): number {
    return this.notifications.filter(n => !n.isRead).length;
  }

  /**
   * 모든 알림 초기화
   */
  clearAll = () => {
    runInAction(() => {
      this.notifications = [];
      this.error = null;
    });
  };

  /**
   * 특정 알림 삭제 (로컬)
   * @param groupId 알림 그룹 ID
   */
  deleteNotification = async (groupId: string) => {
    try {
      const response = await deleteNotificationAPI(groupId);

      // 로컬 상태에서 제거
      if (response.data.isDeleted) {
        runInAction(() => {
          this.notifications = this.notifications.filter(n => n.groupId !== groupId);
        });
      }

      return response;
    } catch (error: any) {
      throw error;
    }
  };

  /**
   * SSE 연결 시작 및 이벤트 리스너 등록
   */
  connectSSE = () => {
    if (this.isSSEConnected) {
      return;
    }

    // SSE 이벤트 핸들러 등록
    notificationSSE.addEventListener(this.handleSSEEvent);

    // SSE 연결 시작
    notificationSSE.connect();

    runInAction(() => {
      this.isSSEConnected = true;
    });
  };

  /**
   * SSE 이벤트 핸들러
   * 실시간 알림 수신 시 호출됨
   */
  private handleSSEEvent = (event: SSENotification) => {
    // 인앱 토스트 표시
    const postId =
      event.eventType === 'POST_REACTION'
        ? (event.payload as SSEPostReactionPayload).postId
        : event.eventType === 'POST_TAG'
        ? (event.payload as SSEPostTagPayload).postId
        : undefined;

    sseNotificationToastStore.showNotification({
      eventType: event.eventType,
      fromUserId: event.fromUser.id,
      fromUserName: event.fromUser.name,
      message: event.message,
      postId,
    });

    // 목록 재조회
    this.fetchNotifications();
  };

  /**
   * SSE 연결 종료
   */
  disconnectSSE = () => {
    if (!this.isSSEConnected) {
      return;
    }

    notificationSSE.removeEventListener(this.handleSSEEvent);
    notificationSSE.disconnect();

    runInAction(() => {
      this.isSSEConnected = false;
    });
  };
}

export const postNotificationStore = new PostNotificationStore();

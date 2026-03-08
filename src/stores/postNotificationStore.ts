import {makeAutoObservable, runInAction} from 'mobx';
import {Notification, SSENotification, SSEPostReactionPayload, SSEPostTagPayload} from '../types/notificationTypes';
import {getNotifications} from '../apis/getNotifications';
import {patchNotificationRead} from '../apis/patchNotificationRead';
import {deleteNotification as deleteNotificationAPI} from '../apis/deleteNotification';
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
    console.log('📬 [2번 API] GET /notifications 시작...');

    this.isLoading = true;
    this.error = null;

    try {
      const response = await getNotifications();
      console.log('📬 [2번 API] 응답 받음:', response);

      runInAction(() => {
        this.notifications = response.data;
        this.isLoading = false;
        console.log('✅ [2번 API] 알림 목록 로드 완료:', response.data.length, '개');
      });
    } catch (err: any) {
      console.error('❌ [2번 API] 알림 목록 조회 실패:', err);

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
      console.log(`📖 [3번 API] PATCH /notifications/${groupId} 시작...`);

      // API 호출
      const response = await patchNotificationRead(groupId);
      console.log('✅ [3번 API] 서버 응답:', response.message);

      // 로컬 상태 업데이트
      runInAction(() => {
        const notification = this.notifications.find(n => n.groupId === groupId);
        if (notification) {
          notification.isRead = true;
          console.log(`✅ [3번 API] 알림 읽음 처리 완료: groupId=${groupId}`);
        }
      });

      return response;
    } catch (error: any) {
      console.error(`❌ [3번 API] 알림 읽음 처리 실패: groupId=${groupId}`, error);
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
      console.log('🗑️ 알림 목록 초기화');
    });
  };

  /**
   * 특정 알림 삭제 (로컬)
   * @param groupId 알림 그룹 ID
   */
  deleteNotification = async (groupId: string) => {
    try {
      console.log(`🗑️ [DELETE API] DELETE /notifications/${groupId} 시작...`);

      // 삭제 API 호출
      const response = await deleteNotificationAPI(groupId);
      console.log('✅ [DELETE API] 서버 응답:', response);

      // 로컬 상태에서 제거
      if (response.data.isDeleted) {
        runInAction(() => {
          this.notifications = this.notifications.filter(n => n.groupId !== groupId);
          console.log(`✅ 알림 삭제 완료: groupId=${groupId}`);
        });
      }

      return response;
    } catch (error: any) {
      console.error(`❌ 알림 삭제 실패: groupId=${groupId}`, error);
      throw error;
    }
  };

  /**
   * SSE 연결 시작 및 이벤트 리스너 등록
   */
  connectSSE = () => {
    if (this.isSSEConnected) {
      console.log('⚠️ [1번 SSE] 이미 연결됨');
      return;
    }

    console.log('🔌 [1번 SSE] GET /notifications/stream 연결 시작...');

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
    console.log('📬 새 알림 수신:', event);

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

    console.log('🔌 SSE 연결 종료...');

    notificationSSE.removeEventListener(this.handleSSEEvent);
    notificationSSE.disconnect();

    runInAction(() => {
      this.isSSEConnected = false;
    });
  };
}

export const postNotificationStore = new PostNotificationStore();

import {makeAutoObservable, runInAction} from 'mobx';
import {
  PostReactionNotification,
  SSEPostReactionEvent,
} from '../types/notificationTypes';
import {getNotifications} from '../apis/getNotifications';
import {patchNotificationRead} from '../apis/patchNotificationRead';
import {notificationSSE} from '../services/notificationSSE';

/**
 * 게시물 반응 알림 관리 Store
 * - GET /notifications API로 초기 알림 목록 로드
 * - postId별 알림 그룹화 관리
 * - 읽음/안읽음 상태 관리
 * - SSE 실시간 업데이트
 */
class PostNotificationStore {
  notifications: PostReactionNotification[] = [];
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
    console.log('📬 [2번 API] isLoading 설정 전:', this.isLoading);

    this.isLoading = true;
    this.error = null;

    console.log('📬 [2번 API] isLoading 설정 후:', this.isLoading);

    try {
      console.log('📬 [2번 API] getNotifications() 호출 시작...');
      const response = await getNotifications();
      console.log('📬 [2번 API] 응답 받음:', response);

      runInAction(() => {
        console.log('📬 [2번 API] runInAction 시작');
        this.notifications = response.data;
        this.isLoading = false;
        console.log(
          '✅ [2번 API] 알림 목록 로드 완료:',
          response.data.length,
          '개',
        );
      });
    } catch (err: any) {
      console.error('❌ [2번 API] catch 블록 진입');
      console.error('❌ [2번 API] err 타입:', typeof err);
      console.error('❌ [2번 API] err 전체:', err);
      console.error('❌ [2번 API] err.message:', err?.message);
      console.error('❌ [2번 API] err.response:', err?.response);
      console.error('❌ [2번 API] err.response?.data:', err?.response?.data);
      console.error(
        '❌ [2번 API] err.response?.status:',
        err?.response?.status,
      );

      runInAction(() => {
        console.log('❌ [2번 API] runInAction (에러) 시작');
        this.isLoading = false;
        this.error =
          err?.message || String(err) || '알림을 불러오는데 실패했습니다.';
        console.error('❌ 알림 목록 조회 실패 - 최종 에러:', this.error);
      });
    }
  };

  /**
   * 특정 postId의 알림 업데이트 (SSE 이벤트 수신 시 사용)
   * @param postId 게시물 ID
   * @param newData 새로운 알림 데이터
   */
  updateNotification = (
    postId: number,
    newData: Partial<PostReactionNotification>,
  ) => {
    runInAction(() => {
      const index = this.notifications.findIndex(n => n.postId === postId);

      if (index !== -1) {
        // 기존 알림 업데이트
        this.notifications[index] = {
          ...this.notifications[index],
          ...newData,
        };
        console.log(`🔄 알림 업데이트: postId=${postId}`, newData);
      } else {
        // 새로운 알림 추가 (맨 앞에)
        if (newData.postId && newData.totalCount !== undefined) {
          this.notifications.unshift(newData as PostReactionNotification);
          console.log(`➕ 새 알림 추가: postId=${postId}`);
        }
      }
    });
  };

  /**
   * 특정 postId의 알림을 읽음 처리 (API 호출 + 로컬 상태 업데이트)
   * @param postId 게시물 ID
   */
  markAsRead = async (postId: number) => {
    try {
      console.log(`📖 [3번 API] PATCH /notifications/${postId}/read 시작...`);

      // API 호출
      const response = await patchNotificationRead(postId);
      console.log('✅ [3번 API] 서버 응답:', response.message);

      // 로컬 상태 업데이트
      runInAction(() => {
        const notification = this.notifications.find(n => n.postId === postId);
        if (notification) {
          notification.readStatus = true;
          console.log(`✅ [3번 API] 알림 읽음 처리 완료: postId=${postId}`);
        }
      });

      return response;
    } catch (error: any) {
      console.error(
        `❌ [3번 API] 알림 읽음 처리 실패: postId=${postId}`,
        error,
      );
      throw error;
    }
  };

  /**
   * 안읽은 알림 개수 반환
   */
  get unreadCount(): number {
    return this.notifications.filter(n => !n.readStatus).length;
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
   * new_post_reaction 이벤트 수신 시 호출됨
   */
  private handleSSEEvent = (event: SSEPostReactionEvent) => {
    console.log('📬 새 반응 알림 수신:', event);

    const {postId, emoji} = event;

    runInAction(() => {
      const notification = this.notifications.find(n => n.postId === postId);

      if (notification) {
        // 기존 알림 업데이트
        notification.totalCount += 1;
        notification.data.emojis.push(emoji);
        notification.readStatus = false; // 새 반응이므로 안읽음 처리
        notification.timeBetween = 'just now';

        console.log(
          `🔄 알림 업데이트: postId=${postId}, totalCount=${notification.totalCount}`,
        );
      } else {
        // 새로운 알림 추가
        const newNotification: PostReactionNotification = {
          postId,
          totalCount: 1,
          message: 'People reacted to your post.',
          data: {emojis: [emoji]},
          readStatus: false,
          timeBetween: 'just now',
        };

        this.notifications.unshift(newNotification);
        console.log(`➕ 새 알림 추가: postId=${postId}`);
      }
    });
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

  /**
   * 테스트용: 3번 API 직접 호출
   * 콘솔에서 postNotificationStore.testMarkAsRead(123) 형태로 호출
   */
  testMarkAsRead = async (postId: number) => {
    console.log(`🧪 [테스트] 3번 API 호출 시작 - postId: ${postId}`);
    try {
      await this.markAsRead(postId);
      console.log(`🧪 [테스트] 3번 API 호출 성공 - postId: ${postId}`);
    } catch (error) {
      console.error(`🧪 [테스트] 3번 API 호출 실패 - postId: ${postId}`, error);
    }
  };
}

export const postNotificationStore = new PostNotificationStore();

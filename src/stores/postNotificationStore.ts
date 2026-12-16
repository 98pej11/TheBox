import {AppState, AppStateStatus, NativeEventSubscription} from 'react-native';
import {makeAutoObservable, runInAction} from 'mobx';
import {Notification, SSENotification, SSEPostReactionPayload, SSEPostTagPayload} from '../types/notificationTypes';
import {getNotifications, patchNotificationRead, deleteNotification as deleteNotificationAPI} from '@/apis';
import {notificationSSE} from '../services/notificationSSE';
import {sseNotificationToastStore} from './sseNotificationToastStore';
import {accountStore} from './accountStore';
import {t} from '@/i18n';

/**
 * 알림 관리 Store
 * - GET /notifications API로 알림 목록 로드
 * - groupId별 알림 관리
 * - 읽음/안읽음 상태 관리
 * - SSE 실시간 업데이트
 *
 * SSE 연결은 로그인 시 한 번 맺고 끝이라, 한 번 끊기면 되살릴 경로가 없었다.
 * iOS는 백그라운드에서 소켓을 끊고, 재연결을 모두 소진하면 서비스가 스스로
 * 연결을 접는다. 둘 다 에러 없이 조용히 멈추므로 사용자는 알림이 안 온다는
 * 사실조차 모른다. 그래서 포그라운드 복귀를 감시해 그때마다 다시 맺는다.
 */
export class PostNotificationStore {
  notifications: Notification[] = [];
  isLoading: boolean = false;
  error: string | null = null;
  isSSEConnected: boolean = false;

  // 포그라운드 복귀 판단용 — 화면에 그리는 값이 아니라 observable로 두지 않는다
  private appState: AppStateStatus = AppState.currentState;
  private appStateSubscription: NativeEventSubscription | null = null;

  constructor() {
    // 두 필드는 화면에 그리는 값이 아니라 observable에서 뺀다.
    // private 필드는 MobX의 AnnotationsMap 타입에 잡히지 않아 캐스팅이 필요하다.
    makeAutoObservable(this, {
      appState: false,
      appStateSubscription: false,
    } as any);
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
        this.error = err?.message || t('알림을 불러오는데 실패했습니다.');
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
    // 감시는 연결 성공 여부와 무관하게 건다. 재연결을 소진해 연결을 포기한
    // 뒤에도 이 감시가 살아 있어야 포그라운드 복귀로 되살아난다.
    this.watchAppState();

    if (this.isSSEConnected) {
      return;
    }

    // SSE 이벤트 핸들러 등록
    notificationSSE.addEventListener(this.handleSSEEvent);

    // 재연결을 모두 소진하면 플래그를 되돌려야 다음 connectSSE()가 다시 시도한다.
    // (예전엔 연결이 죽어도 플래그가 true로 남아 재로그인 전까지 알림이 멈췄다)
    notificationSSE.onPermanentFailure = this.handleSSEPermanentFailure;

    // SSE 연결 시작
    notificationSSE.connect();

    runInAction(() => {
      this.isSSEConnected = true;
    });
  };

  /**
   * SSE 재연결 소진 시 호출 — 스토어의 연결 상태를 실제와 맞춘다
   */
  private handleSSEPermanentFailure = () => {
    notificationSSE.removeEventListener(this.handleSSEEvent);
    notificationSSE.onPermanentFailure = null;

    runInAction(() => {
      this.isSSEConnected = false;
    });
  };

  /**
   * 포그라운드 복귀 감시 시작 (중복 등록하지 않는다)
   */
  private watchAppState = () => {
    if (this.appStateSubscription) {
      return;
    }

    this.appStateSubscription = AppState.addEventListener(
      'change',
      this.handleAppStateChange,
    );
  };

  private unwatchAppState = () => {
    this.appStateSubscription?.remove();
    this.appStateSubscription = null;
  };

  private handleAppStateChange = (next: AppStateStatus) => {
    const cameToForeground =
      /inactive|background/.test(this.appState) && next === 'active';
    this.appState = next;

    if (cameToForeground) {
      this.resyncSSE();
    }
  };

  /**
   * 연결 상태를 믿지 않고 SSE를 새로 맺는다.
   *
   * 백그라운드에서 소켓이 끊겨도 polyfill이 항상 에러를 올려주지는 않아
   * isSSEConnected가 true인 채 알림만 멈추는 경우가 있다. 그래서 플래그를
   * 보고 건너뛰지 않고 매번 끊고 다시 연결한다.
   */
  private resyncSSE = () => {
    // 로그아웃 상태에서 복귀한 경우에는 아무것도 하지 않는다
    if (!accountStore.accessToken) {
      return;
    }

    notificationSSE.addEventListener(this.handleSSEEvent);
    notificationSSE.onPermanentFailure = this.handleSSEPermanentFailure;
    notificationSSE.disconnect();
    notificationSSE.connect();

    runInAction(() => {
      this.isSSEConnected = true;
    });

    // 끊겨 있던 동안 도착한 알림은 스트림으로 오지 않으므로 목록으로 메운다
    this.fetchNotifications();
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
      fromUserId: event.fromUser?.id,
      fromUserName:
        event.fromUser?.name ??
        (event.eventType === 'INQUIRY_REPLIED' ? t('고객센터') : ''),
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
    // 로그아웃 같은 명시적 종료에서는 포그라운드 감시도 같이 내린다
    this.unwatchAppState();

    if (!this.isSSEConnected) {
      return;
    }

    notificationSSE.removeEventListener(this.handleSSEEvent);
    notificationSSE.onPermanentFailure = null;
    notificationSSE.disconnect();

    runInAction(() => {
      this.isSSEConnected = false;
    });
  };
}

export const postNotificationStore = new PostNotificationStore();

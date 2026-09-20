import {SSENotification} from '../types/notificationTypes';
import {accountStore} from '../stores/accountStore';
import {postRefreshToken} from '@/apis';
import {runInAction} from 'mobx';
import AsyncStorage from '@react-native-async-storage/async-storage';
// @ts-ignore
import {EventSourcePolyfill} from 'event-source-polyfill';

/**
 * SSE 연결 관리 서비스
 * - GET /notifications/stream (포트 8080)
 * - Authorization 헤더 필수
 *
 * event-source-polyfill은 실패 종류에 따라 다른 이벤트를 넘긴다.
 * - HTTP 상태 실패(401/500 등): ConnectionEvent {status, statusText, headers}
 *   → polyfill이 close()하고 자체 재시도를 하지 않는다 (readyState 2)
 * - 열려 있던 스트림이 끊김: ErrorEvent {error}
 *   → polyfill이 스스로 지수 백오프로 재연결한다 (readyState 0)
 * 두 경우를 구분하지 않으면 polyfill과 재연결이 겹쳐 연결이 중첩된다.
 */

const SSE_BASE_URL = 'http://43.203.49.193:8080';
const SSE_ENDPOINT = '/notifications/stream';

export type SSEEventHandler = (event: SSENotification) => void;

export class NotificationSSEService {
  private eventSource: EventSourcePolyfill | null = null;
  private eventHandlers: SSEEventHandler[] = [];
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000; // 첫 재시도 3초, 이후 지수 백오프
  private maxReconnectDelay = 30000; // 백오프 상한 30초
  private isConnecting = false;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private openedAt = 0;
  // 연결이 이 시간 이상 유지됐을 때만 "성공"으로 보고 재시도 횟수를 초기화한다
  private stableConnectionDelay = 30000;

  /**
   * 재연결을 모두 소진해 연결을 포기했을 때 호출된다.
   * 스토어가 연결 상태 플래그를 되돌리는 용도.
   */
  onPermanentFailure: (() => void) | null = null;

  /**
   * SSE 연결 시작 (event-source-polyfill 사용)
   */
  async connect(isRetry = false) {
    if (!isRetry) {
      this.reconnectAttempts = 0;
    }

    const token = accountStore.accessToken;

    if (!token) {
      return;
    }

    if (this.isConnecting) {
      return;
    }

    this.isConnecting = true;

    const url = `${SSE_BASE_URL}${SSE_ENDPOINT}`;

    // @ts-ignore
    this.eventSource = new EventSourcePolyfill(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      heartbeatTimeout: 300000, // 5분 (서버 heartbeat 없을 때 타임아웃 방지)
    });

    // 연결 성공
    this.eventSource.onopen = () => {
      this.isConnecting = false;

      // 여기서 바로 reconnectAttempts를 0으로 만들면, 열자마자 끊기는 상황에서
      // 재시도 상한이 매번 리셋돼 무한 재연결이 된다.
      // 대신 연 시각만 남기고, 실제 초기화는 실패 시점에 유지 시간을 보고 판단한다.
      this.openedAt = Date.now();
    };

    // 에러 처리
    this.eventSource.onerror = async (event: any) => {
      this.isConnecting = false;

      // HTTP 상태 실패는 ConnectionEvent로 오고 status를 갖는다.
      // (스트림 끊김은 ErrorEvent라 status가 없다 — 예전엔 event.error.message를
      //  문자열로 뒤져서 401을 한 번도 잡지 못했다)
      const status: number | undefined = event?.status;

      if (status === 401) {
        this.disconnect();

        const refreshToken = accountStore.refreshToken;
        if (!refreshToken) {
          return;
        }

        try {
          const res = await postRefreshToken(refreshToken);
          runInAction(() => {
            accountStore.accessToken = res.accessToken;
            accountStore.refreshToken = res.refreshToken || refreshToken;
          });
          await AsyncStorage.setItem('accessToken', res.accessToken);
          await AsyncStorage.setItem('refreshToken', res.refreshToken || refreshToken);
          this.reconnectAttempts = 0;
          this.connect();
        } catch (e) {
        }
        return;
      }

      // readyState가 CLOSED(2)가 아니면 polyfill이 스스로 재연결하는 중이다.
      // 여기서 또 connect()하면 재연결 엔진이 겹쳐 연결이 중첩된다.
      if (this.eventSource?.readyState !== 2) {
        return;
      }

      this.handleReconnect();
    };

    // notification 커스텀 이벤트 (POST_REACTION, POST_TAG, FRIEND_ACCEPT 공통)
    this.eventSource.addEventListener('notification', (event: any) => {
      try {
        const parsedData: SSENotification = JSON.parse(event.data);
        this.handleNotificationEvent(parsedData);
      } catch (error) {
      }
    });
  }

  private handleNotificationEvent(data: SSENotification) {
    this.eventHandlers.forEach(handler => handler(data));
  }

  /**
   * SSE 재연결 처리
   */
  private handleReconnect() {
    // 이미 재연결이 예약돼 있으면 타이머를 겹쳐 쌓지 않는다
    if (this.reconnectTimer) {
      return;
    }

    // 충분히 오래 유지된 연결이 끊긴 것이라면 일시적 장애로 보고 상한을 초기화한다.
    // 열리자마자 죽는 플래핑에서는 초기화하지 않아 상한이 실제로 동작한다.
    const stayedOpen =
      this.openedAt > 0 &&
      Date.now() - this.openedAt >= this.stableConnectionDelay;
    if (stayedOpen) {
      this.reconnectAttempts = 0;
    }
    this.openedAt = 0;

    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      // 서버가 계속 실패를 돌려주는 상황. 무한 재시도로 로그를 도배하는 대신
      // 연결을 접고 스토어에 알려 실제 상태를 반영하게 한다.
      this.disconnect();
      this.onPermanentFailure?.();
      return;
    }

    const delay = Math.min(
      this.reconnectDelay * Math.pow(2, this.reconnectAttempts),
      this.maxReconnectDelay,
    );
    this.reconnectAttempts++;

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.disconnect();
      this.connect(true);
    }, delay);
  }

  /**
   * 이벤트 핸들러 등록
   */
  addEventListener(handler: SSEEventHandler) {
    // 포그라운드 복귀로 다시 등록될 때 중복되면 토스트가 두 번 뜬다
    if (this.eventHandlers.includes(handler)) {
      return;
    }

    this.eventHandlers.push(handler);
  }

  /**
   * 이벤트 핸들러 제거
   */
  removeEventListener(handler: SSEEventHandler) {
    this.eventHandlers = this.eventHandlers.filter(h => h !== handler);
  }

  /**
   * SSE 연결 종료
   */
  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.openedAt = 0;

    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }

    this.isConnecting = false;
  }

  /**
   * 연결 상태 확인
   */
  isConnected(): boolean {
    return this.eventSource !== null && this.eventSource.readyState === 1;
  }
}

// 싱글톤 인스턴스
export const notificationSSE = new NotificationSSEService();

import {SSENotification} from '../types/notificationTypes';
import {accountStore} from '../stores/accountStore';
import {postRefreshToken} from '@/apis';
import {runInAction} from 'mobx';
import AsyncStorage from '@react-native-async-storage/async-storage';
// @ts-ignore
import {EventSourcePolyfill} from 'event-source-polyfill';

/**
 * SSE 연결 관리 서비스
 * - 포트 8000 사용
 * - GET /notifications/stream
 * - Authorization 헤더 필수
 */

const SSE_BASE_URL = 'http://43.203.49.193:8080';
const SSE_ENDPOINT = '/notifications/stream';

export type SSEEventHandler = (event: SSENotification) => void;

export class NotificationSSEService {
  private eventSource: EventSourcePolyfill | null = null;
  private eventHandlers: SSEEventHandler[] = [];
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000; // 3초
  private isConnecting = false;

  /**
   * SSE 연결 시작 (event-source-polyfill 사용)
   */
  async connect() {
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
      this.reconnectAttempts = 0;
      this.isConnecting = false;
    };

    // 에러 처리
    this.eventSource.onerror = async (event: any) => {
      this.isConnecting = false;

      const errorMessage = event.error?.message || '';
      const is401 = errorMessage.includes('401');

      if (is401) {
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

      if (
        this.eventSource?.readyState === 2 ||
        this.eventSource?.readyState === 0
      ) {
        this.handleReconnect();
      }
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
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      return;
    }

    this.reconnectAttempts++;

    setTimeout(() => {
      this.disconnect();
      this.connect();
    }, this.reconnectDelay);
  }

  /**
   * 이벤트 핸들러 등록
   */
  addEventListener(handler: SSEEventHandler) {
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
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
      this.isConnecting = false;
    }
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

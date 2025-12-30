import {SSENotification} from '../types/notificationTypes';
import {accountStore} from '../stores/accountStore';
// @ts-ignore
import {EventSourcePolyfill} from 'event-source-polyfill';

/**
 * SSE 연결 관리 서비스
 * - 포트 8001 사용
 * - GET /notifications/stream
 * - Authorization 헤더 필수
 */

const SSE_BASE_URL = 'http://43.203.49.193:8001';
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
      console.error('❌ SSE 연결 실패: Authorization 토큰 없음');
      return;
    }

    if (this.isConnecting) {
      console.log('⚠️ SSE 연결 진행 중...');
      return;
    }

    this.isConnecting = true;

    const url = `${SSE_BASE_URL}${SSE_ENDPOINT}`;
    console.log('🔌 SSE 연결 시작...');
    console.log('📡 URL:', url);
    console.log('🔑 Authorization:', `Bearer ${token.substring(0, 20)}...`);

    // @ts-ignore
    this.eventSource = new EventSourcePolyfill(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      heartbeatTimeout: 300000, // 5분 (서버 heartbeat 없을 때 타임아웃 방지)
    });

    console.log(
      '📊 EventSource 생성 직후 readyState:',
      this.eventSource.readyState,
    );

    // 연결 타임아웃 체크 (10초)
    setTimeout(() => {
      if (this.eventSource && this.eventSource.readyState === 0) {
        console.warn('⚠️ SSE 연결이 10초 동안 CONNECTING 상태입니다.');
        console.warn('⚠️ 서버가 응답하지 않거나 CORS 문제일 수 있습니다.');
      }
    }, 10000);

    // 연결 성공
    this.eventSource.onopen = () => {
      console.log('✅ SSE 연결 성공! (onopen)');
      console.log('📊 연결 성공 시 readyState:', this.eventSource?.readyState);
      this.reconnectAttempts = 0;
      this.isConnecting = false;

      // 연결 성공 후 상태를 계속 모니터링
      setTimeout(() => {
        console.log('🔍 5초 후 readyState:', this.eventSource?.readyState);
      }, 5000);
    };

    // 에러 처리
    this.eventSource.onerror = (event: any) => {
      // 타임아웃으로 인한 재연결은 정상 동작이므로 warn으로 처리
      const isTimeout = event.error?.message?.includes('No activity');
      if (isTimeout) {
        console.log('🔄 SSE 타임아웃, 재연결 시도...');
      } else {
        console.warn('⚠️ SSE 연결 오류:', event.type);
      }

      // "Cannot open, already sending" 에러는 서버가 응답을 끝내고 연결을 종료한 것
      // 이는 정상적인 SSE 동작이 아니므로 재연결 시도
      if (event.error?.message?.includes('Cannot open')) {
        console.warn('⚠️ 서버가 연결을 즉시 종료했습니다. 재연결 시도...');
      }

      this.isConnecting = false;

      // readyState: 0 = CONNECTING, 1 = OPEN, 2 = CLOSED
      // readyState가 0이면 연결이 끊긴 것이므로 재연결
      if (
        this.eventSource?.readyState === 2 ||
        this.eventSource?.readyState === 0
      ) {
        console.log('🔄 SSE 연결 끊김, 3초 후 재연결 시도...');
        this.handleReconnect();
      }
    };

    // message 이벤트 (기본 이벤트 타입)
    this.eventSource.onmessage = (event: any) => {
      console.log('💬 SSE message 이벤트:', event);
      console.log('💬 SSE message data:', event.data);

      // 만약 type 필드가 있다면 파싱
      try {
        const data = JSON.parse(event.data);
        console.log('📦 파싱된 데이터:', data);

        // 이벤트 타입에 따라 처리
        if (
          data.type === 'new_post_reaction' ||
          event.type === 'new_post_reaction'
        ) {
          this.handlePostReactionEvent(data);
        }
      } catch (e) {
        console.log('💬 일반 텍스트 메시지:', event.data);
      }
    };

    // new_post_reaction 커스텀 이벤트
    this.eventSource.addEventListener('new_post_reaction', (event: any) => {
      console.log('📬 new_post_reaction 이벤트 수신:', event);
      try {
        const parsedData: SSENotification = JSON.parse(event.data);
        this.handlePostReactionEvent(parsedData);
      } catch (error) {
        console.error('❌ SSE 이벤트 파싱 오류:', error);
      }
    });
  }

  private handlePostReactionEvent(data: SSENotification) {
    console.log('📬 게시물 반응 이벤트 처리:', data);
    this.eventHandlers.forEach(handler => handler(data));
  }

  /**
   * SSE 재연결 처리
   */
  private handleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('❌ SSE 최대 재연결 시도 횟수 초과');
      return;
    }

    this.reconnectAttempts++;
    console.log(
      `🔄 SSE 재연결 시도 (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`,
    );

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
    console.log('➕ SSE 이벤트 핸들러 등록');
  }

  /**
   * 이벤트 핸들러 제거
   */
  removeEventListener(handler: SSEEventHandler) {
    this.eventHandlers = this.eventHandlers.filter(h => h !== handler);
    console.log('➖ SSE 이벤트 핸들러 제거');
  }

  /**
   * SSE 연결 종료
   */
  disconnect() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
      this.isConnecting = false;
      console.log('🔌 SSE 연결 종료');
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

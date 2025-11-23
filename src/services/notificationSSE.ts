import {SSEPostReactionEvent} from '../types/notificationTypes';
import {accountStore} from '../stores/accountStore';

/**
 * SSE 연결 관리 서비스
 * - 포트 8001 사용
 * - GET /notifications/stream
 * - Authorization 헤더 필수
 */

const SSE_BASE_URL = 'http://43.203.49.193:8001';
const SSE_ENDPOINT = '/notifications/stream';

export type SSEEventHandler = (event: SSEPostReactionEvent) => void;

export class NotificationSSEService {
  private eventSource: EventSource | null = null;
  private eventHandlers: SSEEventHandler[] = [];
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000; // 3초

  /**
   * SSE 연결 시작
   */
  connect() {
    const token = accountStore.accessToken;

    if (!token) {
      console.error('❌ SSE 연결 실패: Authorization 토큰 없음');
      return;
    }

    // Authorization 헤더를 포함한 URL 구성
    // EventSource는 헤더를 직접 설정할 수 없으므로 쿼리 파라미터로 전달
    const url = `${SSE_BASE_URL}${SSE_ENDPOINT}?token=${token}`;

    try {
      console.log('🔌 SSE 연결 시작...');

      // @ts-ignore - React Native에서 EventSource 사용
      this.eventSource = new EventSource(url);

      this.eventSource.onopen = () => {
        console.log('✅ SSE 연결 성공');
        this.reconnectAttempts = 0; // 연결 성공 시 재연결 카운트 초기화
      };

      this.eventSource.onerror = error => {
        console.error('❌ SSE 연결 오류:', error);
        this.handleReconnect();
      };

      // new_post_reaction 이벤트 리스너
      this.eventSource.addEventListener('new_post_reaction', (event: any) => {
        try {
          const data: SSEPostReactionEvent = JSON.parse(event.data);
          console.log('📬 SSE 이벤트 수신:', data);

          // 모든 핸들러에게 이벤트 전달
          this.eventHandlers.forEach(handler => handler(data));
        } catch (error) {
          console.error('❌ SSE 이벤트 파싱 오류:', error);
        }
      });
    } catch (error) {
      console.error('❌ SSE 연결 생성 실패:', error);
      this.handleReconnect();
    }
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
      console.log('🔌 SSE 연결 종료');
    }
  }

  /**
   * 연결 상태 확인
   */
  isConnected(): boolean {
    return this.eventSource?.readyState === EventSource.OPEN;
  }
}

// 싱글톤 인스턴스
export const notificationSSE = new NotificationSSEService();

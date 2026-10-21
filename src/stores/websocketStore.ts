import {makeAutoObservable, runInAction} from 'mobx';
import {WS_BASE_URL} from '@/apis/apiEndpoints';

const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_INTERVAL_MS = 3000;

class WebSocketStore {
  ws: WebSocket | null = null;
  isConnected: boolean = false;
  messageHandlers: ((data: any) => void)[] = [];

  private currentRoomKey: string | null = null;
  private currentToken: string | null = null;
  private reconnectAttempts: number = 0;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private isManualDisconnect: boolean = false;

  constructor() {
    makeAutoObservable(this, {
      messageHandlers: false,
      ws: false,
    });
  }

  connect(roomKey: string, token: string) {
    this.isManualDisconnect = false;
    this.currentRoomKey = roomKey;
    this.currentToken = token;
    this.reconnectAttempts = 0;

    this.clearReconnectTimeout();
    this.createConnection();
  }

  private createConnection() {
    // 기존 연결 정리 (핸들러는 유지)
    if (this.ws) {
      this.ws.onopen = null;
      this.ws.onmessage = null;
      this.ws.onclose = null;
      this.ws.onerror = null;
      this.ws.close(1000);
      this.ws = null;
    }

    const url = `${WS_BASE_URL}/ws/chat/${this.currentRoomKey}/?token=${this.currentToken}`;
    this.ws = new WebSocket(url);

    this.ws.onopen = () => {
      runInAction(() => {
        this.isConnected = true;
        this.reconnectAttempts = 0;
      });
    };

    this.ws.onmessage = event => {
      try {
        const data = JSON.parse(event.data);
        this.messageHandlers.forEach(handler => handler(data));
      } catch (error) {
        console.error('Failed to parse message:', error);
      }
    };

    this.ws.onclose = () => {
      runInAction(() => {
        this.isConnected = false;
        this.ws = null;
      });

      if (!this.isManualDisconnect) {
        this.attemptReconnect();
      }
    };

    this.ws.onerror = () => {
      runInAction(() => {
        this.isConnected = false;
      });
    };
  }

  private attemptReconnect() {
    if (
      this.isManualDisconnect ||
      !this.currentRoomKey ||
      !this.currentToken ||
      this.reconnectAttempts >= MAX_RECONNECT_ATTEMPTS
    ) {
      return;
    }

    this.reconnectAttempts++;

    this.reconnectTimeout = setTimeout(() => {
      if (!this.isManualDisconnect && this.currentRoomKey && this.currentToken) {
        this.createConnection();
      }
    }, RECONNECT_INTERVAL_MS);
  }

  private clearReconnectTimeout() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
  }

  addMessageHandler(handler: (data: any) => void) {
    this.messageHandlers.push(handler);
  }

  removeMessageHandler(handler: (data: any) => void) {
    this.messageHandlers = this.messageHandlers.filter(h => h !== handler);
  }

  send(payload: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }

  // 방은 WebSocket URL의 room_key로 식별되므로 payload에 roomKey를 넣지 않는다
  sendMessage(
    content: string,
    originId?: number,
    originType?: string,
    messageType: 'TEXT' | 'IMAGE' | 'VIDEO' = 'TEXT',
  ) {
    return this.send({
      eventType: 'SEND',
      messageType,
      content,
      originId: originId ?? null,
      originType: originType ?? null,
    });
  }

  sendTyping() {
    return this.send({eventType: 'TYPING'});
  }

  // 대상은 그 방의 상대방으로 서버가 자동 결정 — messageId/content 등 아무것도 안 넣는다
  sendPoke() {
    return this.send({eventType: 'POKE'});
  }

  sendReaction(messageId: number, reaction: number) {
    return this.send({eventType: 'REACTION', messageId, reaction});
  }

  sendRead(messageIds: number[]) {
    return this.send({eventType: 'READ', messageIds});
  }

  // 메시지 수정/삭제는 REST 엔드포인트가 아니라 이 소켓으로 처리한다.
  // 성공하면 방 전체(본인 포함)에 같은 모양으로 브로드캐스트되고,
  // 거부되면 요청자에게만 {"error": "Cannot edit/delete this message"}가 온다.
  // 화면 갱신은 브로드캐스트를 받는 시점에만 한다 (낙관적 업데이트 없음).
  sendEdit(messageId: number, content: string) {
    return this.send({eventType: 'EDIT', messageId, content});
  }

  sendDelete(messageId: number) {
    return this.send({eventType: 'DELETE', messageId});
  }

  disconnect() {
    this.isManualDisconnect = true;
    this.clearReconnectTimeout();
    this.currentRoomKey = null;
    this.currentToken = null;
    this.reconnectAttempts = 0;

    if (this.ws) {
      this.ws.onopen = null;
      this.ws.onmessage = null;
      this.ws.onclose = null;
      this.ws.onerror = null;
      this.ws.close(1000);
      this.ws = null;
    }

    runInAction(() => {
      this.isConnected = false;
    });

    this.messageHandlers = [];
  }
}

export const websocketStore = new WebSocketStore();

import {makeAutoObservable, runInAction} from 'mobx';

const WS_BASE_URL = 'ws://43.203.49.193:8080';
const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_INTERVAL_MS = 3000;

class WebSocketStore {
  ws: WebSocket | null = null;
  isConnected: boolean = false;
  messageHandlers: ((data: any) => void)[] = [];

  private currentRoomKey: string | null = null;
  private currentToken: string | null = null;
  private reconnectAttempts: number = 0;
  private reconnectTimeout: NodeJS.Timeout | null = null;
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

  sendMessage(roomKey: string, content: string, originId?: number, originType?: string) {
    const payload: any = {eventType: 'CHAT', roomKey, content};
    if (originId && originType) {
      payload.originId = originId;
      payload.originType = originType;
    }
    return this.send(payload);
  }

  sendTyping(roomKey: string) {
    return this.send({eventType: 'TYPING', roomKey});
  }

  sendReaction(roomKey: string, originId: number, reactionType: number) {
    return this.send({eventType: 'REACTION', roomKey, originId, reactionType});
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

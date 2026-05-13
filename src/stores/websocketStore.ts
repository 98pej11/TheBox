import {makeAutoObservable} from 'mobx';

const WS_BASE_URL = 'ws://43.203.49.193:8080';

class WebSocketStore {
  ws: WebSocket | null = null;
  isConnected: boolean = false;
  messageHandlers: ((data: any) => void)[] = [];

  constructor() {
    makeAutoObservable(this);
  }

  connect(roomKey: string, token: string) {
    this.disconnect();

    const url = `${WS_BASE_URL}/ws/chat/${roomKey}/?token=${token}`;
    this.ws = new WebSocket(url);

    this.ws.onopen = () => {
      this.isConnected = true;
    };

    this.ws.onmessage = event => {
      try {
        const data = JSON.parse(event.data);
        this.messageHandlers.forEach(handler => handler(data));
      } catch (error) {
        console.error('❌ Failed to parse message:', error);
      }
    };

    this.ws.onclose = () => {
      this.isConnected = false;
      this.ws = null;
    };

    this.ws.onerror = error => {
      console.error('⚠️ WebSocket error:', error);
    };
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
    } else {
      console.error('❌ WebSocket not connected, readyState:', this.ws?.readyState);
      return false;
    }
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
    if (this.ws) {
      this.ws.close(1000);
      this.ws = null;
      this.isConnected = false;
    }
    this.messageHandlers = [];
  }
}

export const websocketStore = new WebSocketStore();

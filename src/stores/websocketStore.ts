import {makeAutoObservable} from 'mobx';

const WS_URL =
  'ws://ec2-54-180-103-157.ap-northeast-2.compute.amazonaws.com:8080/ws-raw';

class WebSocketStore {
  ws: WebSocket | null = null;
  isConnected: boolean = false;
  currentUserId: number | null = null;
  messageHandlers: ((data: any) => void)[] = [];

  constructor() {
    makeAutoObservable(this);
  }

  connect(userId: number) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      // console.log('✅ WebSocket already connected');
      return;
    }

    // console.log('🚀 Connecting WebSocket...', userId);
    this.currentUserId = userId;
    this.ws = new WebSocket(WS_URL);

    this.ws.onopen = () => {
      // console.log('✅ WebSocket connected');
      this.isConnected = true;

      this.ws?.send(
        JSON.stringify({
          eventType: 'REGISTER',
          userId: userId,
        }),
      );
      // console.log('📤 REGISTER sent:', userId);
    };

    this.ws.onmessage = event => {
      // console.log('🎉🎉🎉 RAW MESSAGE RECEIVED:', event.data);
      try {
        const data = JSON.parse(event.data);
        // console.log('📨 WebSocket received:', data);
        // console.log('📊 Handler count:', this.messageHandlers.length);

        this.messageHandlers.forEach((handler, index) => {
          // console.log(`🔔 Calling handler ${index}...`);
          handler(data);
        });
      } catch (error) {
        console.error('❌ Failed to parse message:', error);
      }
    };

    this.ws.onclose = event => {
      // console.log('❌ WebSocket closed:', event.code);
      this.isConnected = false;
      this.ws = null;

      if (event.code !== 1000 && this.currentUserId) {
        setTimeout(() => {
          // console.log('🔄 Reconnecting...');
          this.connect(this.currentUserId!);
        }, 3000);
      }
    };

    this.ws.onerror = error => {
      console.error('⚠️ WebSocket error:', error);
    };
  }

  addMessageHandler(handler: (data: any) => void) {
    // console.log('➕ Adding message handler');
    this.messageHandlers.push(handler);
    // console.log('📊 Total handlers:', this.messageHandlers.length);
  }

  removeMessageHandler(handler: (data: any) => void) {
    // console.log('➖ Removing message handler');
    this.messageHandlers = this.messageHandlers.filter(h => h !== handler);
    // console.log('📊 Total handlers:', this.messageHandlers.length);
  }

  send(payload: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
      // console.log('✅ Sent:', payload.eventType);
      return true;
    } else {
      console.error(
        '❌ WebSocket not connected, readyState:',
        this.ws?.readyState,
      );
      return false;
    }
  }

  enterRoom(roomKey: string) {
    // console.log('🚪 Entering room:', roomKey);
    return this.send({
      eventType: 'ENTER_ROOM',
      userId: this.currentUserId,
      roomKey,
    });
  }

  leaveRoom() {
    // console.log('🚪 Leaving room');
    return this.send({
      eventType: 'LEAVE_ROOM',
      userId: this.currentUserId,
    });
  }

  sendMessage(
    roomKey: string,
    content: string,
    originId?: number,
    originType?: string,
  ) {
    // console.log('💬 Sending message:', content);
    // console.log('🔌 WebSocket 상태:', this.ws?.readyState);
    // console.log('🔌 연결 상태:', this.isConnected);
    const payload: any = {
      eventType: 'CHAT',
      userId: this.currentUserId,
      roomKey,
      content,
    };

    if (originId && originType) {
      payload.originId = originId;
      payload.originType = originType;
    }

    // console.log('📤 전송 페이로드:', JSON.stringify(payload, null, 2));

    return this.send(payload);
  }

  sendTyping(roomKey: string) {
    return this.send({
      eventType: 'TYPING',
      userId: this.currentUserId,
      roomKey,
    });
  }

  // 👇 추가: 리액션 전송
  sendReaction(roomKey: string, originId: number, reactionType: number) {
    // console.log('❤️ Sending reaction:', reactionType, 'to message:', originId);
    return this.send({
      eventType: 'REACTION',
      userId: this.currentUserId,
      roomKey,
      originId,
      reactionType,
    });
  }

  disconnect() {
    // console.log('🔌 Disconnecting WebSocket');
    if (this.ws) {
      this.ws.close(1000, 'User logout');
      this.ws = null;
      this.isConnected = false;
      this.currentUserId = null;
      this.messageHandlers = [];
    }
  }
}

export const websocketStore = new WebSocketStore();

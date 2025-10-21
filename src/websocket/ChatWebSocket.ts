import {WebSocketManager} from './WebSocketManager';
import {WebSocketEvent, MessageHandler} from '../types/chat';

export class ChatWebSocket {
  private wsManager: WebSocketManager;
  private messageHandlers: MessageHandler[] = [];
  private currentRoom: string | null = null;
  private authToken: string | null = null;
  private currentUserId: number | null = null;
  private activeSubscriptions: Set<string> = new Set();

  constructor() {
    this.wsManager = new WebSocketManager();
  }

  // WebSocket 연결
  connect(wsUrl: string, authToken: string, userId?: number) {
    if (!authToken) throw new Error('Authentication 토큰 만료');

    this.authToken = authToken;
    this.currentUserId = userId || null;

    this.wsManager.connect(wsUrl, authToken);

    // 사용자 이벤트 구독
    if (this.currentUserId) {
      this.subscribeToUserEvents(this.currentUserId);
    }
  }

  // 메시지 핸들러 등록
  addMessageHandler(handler: MessageHandler) {
    if (typeof handler !== 'function') return;
    this.messageHandlers.push(handler);
  }

  removeMessageHandler(handler: MessageHandler) {
    this.messageHandlers = this.messageHandlers.filter(h => h !== handler);
  }

  // 사용자 이벤트 구독
  private subscribeToUserEvents(userId: number) {
    const userTopic = `/sub/user/${userId}`;
    if (this.activeSubscriptions.has(userTopic)) return;

    const callback = (msg: any) => this.notifyHandlers('USER_EVENT', msg);
    this.wsManager.subscribe(userTopic, callback);
    this.activeSubscriptions.add(userTopic);
  }

  // 채팅방 구독
  subscribeToChatRoom(roomKey: string) {
    if (!this.authToken) throw new Error('No auth token');

    const chatTopic = `/sub/chat/${roomKey}`;
    if (this.activeSubscriptions.has(chatTopic)) return;

    const callback = (msg: any) => this.notifyHandlers('NEW_MESSAGE', msg);
    this.wsManager.subscribe(chatTopic, callback);
    this.activeSubscriptions.add(chatTopic);
    this.currentRoom = roomKey;
  }

  // 메시지 전송
  sendMessage(
    roomKey: string,
    content: string,
    messageType: 'TEXT' | 'IMAGE' | 'FILE' = 'TEXT',
  ) {
    if (!this.authToken) throw new Error('No auth token');
    return this.wsManager.send(`/pub/chat/${roomKey}/message/send`, {
      content,
      messageType,
    });
  }

  // // 리액션 추가/삭제
  // reactToMessage(
  //   roomKey: string,
  //   messageId: number,
  //   reactionType:
  //     | 'HEART'
  //     | 'SMILE'
  //     | 'LAUGH'
  //     | 'SURPRISE'
  //     | 'ANGRY'
  //     | 'THUMBS_UP',
  // ) {
  //   if (!this.authToken) throw new Error('No auth token');
  //   return this.wsManager.send(
  //     `/pub/event/${roomKey}/message/${messageId}/react`,
  //     {
  //       reactionType,
  //     },
  //   );
  // }

  // 연결 종료
  disconnect() {
    this.activeSubscriptions.forEach(topic =>
      this.wsManager.unsubscribe(topic),
    );
    this.activeSubscriptions.clear();
    this.currentRoom = null;
    this.authToken = null;
    this.currentUserId = null;
    this.messageHandlers = [];
    this.wsManager.disconnect();
  }

  // 이벤트 핸들러 호출
  private notifyHandlers(eventType: string, data: any) {
    const event: WebSocketEvent = {type: eventType as any, data};
    this.messageHandlers.forEach(handler => {
      try {
        handler(event);
      } catch (err) {
        console.error('Handler error:', err);
      }
    });
  }

  // WebSocket 연결 여부
  isConnected() {
    return this.wsManager.isWebSocketConnected();
  }

  // 연결 상태 변경 핸들러 등록
  onConnectionChange(handler: (connected: boolean) => void) {
    this.wsManager.onConnectionChange = handler;
  }

  // 에러 핸들러 등록
  onError(handler: (error: Event) => void) {
    this.wsManager.onError = handler;
  }
}

import {makeAutoObservable, runInAction} from 'mobx';
import {ChatRoomResponse, Message} from '@/types/chat';
import {accountStore} from '@/stores/accountStore';

interface WebSocketMessage {
  eventType: string;
  userId?: number;
  roomKey?: string;
  content?: string;
  messageId?: number;
  originId?: number;
  originType?: string;
  messageIds?: number[];
  reactionType?: string;
  isMyMessage?: boolean;
  sentAt?: string;
  [key: string]: any;
}

class ChatStore {
  selectedChatRoom: ChatRoomResponse | null = null;
  isConnected: boolean = false;
  messages: Message[] = [];
  currentUserId: number | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  setSelectedChatRoom = (chatRoom: ChatRoomResponse) => {
    this.selectedChatRoom = chatRoom;
  };

  clearSelectedChatRoom = () => {
    this.selectedChatRoom = null;
  };

  // WebSocket 연결 상태 업데이트
  setConnectionStatus = (connected: boolean) => {
    runInAction(() => {
      this.isConnected = connected;
    });
    console.log('WebSocket Connection status:', connected);
  };

  // 현재 사용자 ID 설정
  setCurrentUserId = () => {
    const userId = accountStore.userId;
    if (userId) {
      runInAction(() => {
        this.currentUserId = userId;
      });
      console.log('추출된 userId:', userId);
    }
  };

  // WebSocket 메시지 핸들러
  handleWebSocketMessage = (data: WebSocketMessage) => {
    console.log('Received WebSocket message:', data);

    switch (data.eventType) {
      case 'SEND':
        this.handleNewMessage(data);
        break;
      case 'REACTION':
        this.handleMessageReaction(data);
        break;
      case 'TYPING':
        console.log('User typing:', data.userId);
        break;
      default:
        console.log('Unknown event type:', data.eventType);
    }
  };

  private handleNewMessage = (messageData: any) => {
    console.log('📩 받은 메시지:', messageData);

    const messageId = Number(messageData.messageId || Date.now());

    // senderId로 받음
    const userId = Number(messageData.senderId || messageData.userId || 0);

    // currentUserId와 비교해서 내 메시지인지 판단
    const isMyMessage = userId === this.currentUserId;

    console.log('🔍 메시지 판단:', {
      senderId: userId,
      currentUserId: this.currentUserId,
      isMyMessage,
    });

    const message: Message = {
      messageId: messageId,
      userId: userId,
      isMyMessage: isMyMessage,
      messageType: messageData.messageType || 'TEXT',
      originTarget: messageData.originTarget || {
        originId: 0,
        originType: 'POST',
        originContent: '',
      },
      content: messageData.content || '',
      reaction: messageData.reactions || {
        reactionId: 0,
        reactionUserId: 0,
        reactionType: 'HEART',
      },
      sentAt:
        messageData.createdAt || messageData.sentAt || new Date().toISOString(),
    };

    console.log('✅ 변환된 메시지:', message);

    const exists = this.messages.find(m => m.messageId === message.messageId);
    if (!exists) {
      runInAction(() => {
        this.messages.push(message);
        this.messages.sort(
          (a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime(),
        );
      });
      console.log('📊 총 메시지:', this.messages.length);
    }
  };

  private handleMessageReaction = (eventData: any) => {
    const messageId = Number(eventData.originId || eventData.messageId);
    if (!messageId) return;

    runInAction(() => {
      const message = this.messages.find(m => m.messageId === messageId);
      if (message) {
        message.reaction = {
          reactionId: Number(eventData.reaction?.reactionId || 0),
          reactionUserId: Number(
            eventData.reaction?.reactionUserId || eventData.userId || 0,
          ),
          reactionType:
            eventData.reactionType ||
            eventData.reaction?.reactionType ||
            'HEART',
        };
      }
    });
  };

  get currentRoomMessages() {
    return this.messages;
  }

  clearMessages = () => {
    runInAction(() => {
      this.messages = [];
    });
  };

  addMessage = (message: Message) => {
    runInAction(() => {
      const exists = this.messages.find(m => m.messageId === message.messageId);
      if (!exists) {
        this.messages.push(message);
        this.messages.sort(
          (a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime(),
        );
      }
    });
  };

  disconnect = () => {
    runInAction(() => {
      this.isConnected = false;
      this.currentUserId = null;
      this.messages = [];
    });
  };
}

export const chatStore = new ChatStore();

import {makeAutoObservable, runInAction} from 'mobx';
import {ChatRoomResponse, Message} from '@/types/chat';
import {accountStore} from '@/stores/accountStore';

class ChatStore {
  selectedChatRoom: ChatRoomResponse | null = null;
  messages: Message[] = [];
  currentUserId: number | null = null;
  messageHandler: ((data: any) => void) | null = null;
  typingUsers: Set<number> = new Set(); // 👈 추가: 타이핑 중인 사용자들
  typingTimeouts: Map<number, NodeJS.Timeout> = new Map(); // 👈 추가: 타이핑 타임아웃 관리

  constructor() {
    makeAutoObservable(this);
  }

  setSelectedChatRoom = (chatRoom: ChatRoomResponse) => {
    this.selectedChatRoom = chatRoom;
    console.log('✅ 채팅방 선택됨:', chatRoom.roomKey);
  };

  clearSelectedChatRoom = () => {
    this.selectedChatRoom = null;
  };

  setCurrentUserId = () => {
    const userId = accountStore.userId;
    if (userId) {
      runInAction(() => {
        this.currentUserId = userId;
      });
      console.log('✅ Current userId:', userId);
    }
  };

  subscribeToMessages = () => {
    if (this.messageHandler) {
      console.log('⚠️ Already subscribed');
      return;
    }

    console.log('📬 Subscribing to messages...');

    this.messageHandler = (data: any) => {
      console.log('📩 chatStore received:', data);
      this.handleWebSocketMessage(data);
    };

    const {websocketStore} = require('@/stores/websocketStore');
    websocketStore.addMessageHandler(this.messageHandler);

    console.log('✅ Subscribed to messages');
  };

  unsubscribeFromMessages = () => {
    if (this.messageHandler) {
      console.log('📭 Unsubscribing from messages...');
      const {websocketStore} = require('@/stores/websocketStore');
      websocketStore.removeMessageHandler(this.messageHandler);
      this.messageHandler = null;
      console.log('✅ Unsubscribed');
    }
  };

  handleWebSocketMessage = (data: any) => {
    console.log('🎯 Handling message:', data.eventType);
    console.log('📍 Current room:', this.selectedChatRoom?.roomKey);
    console.log('📍 Message room:', data.roomKey);

    switch (data.eventType) {
      case 'SEND':
      case 'CHAT_MESSAGE':
      case 'MESSAGE':
        this.handleNewMessage(data);
        break;
      case 'REACTION':
        this.handleMessageReaction(data);
        break;
      case 'TYPING':
        this.handleTyping(data); // 👈 수정: 타이핑 핸들러 호출
        break;
      default:
        console.log('❓ Unknown event type:', data.eventType);
    }
  };

  // 👇 추가: 타이핑 이벤트 처리
  private handleTyping = (data: any) => {
    const userId = Number(data.userId || data.senderId);

    // 본인이 아닌 경우에만 처리
    if (userId && userId !== this.currentUserId) {
      console.log('⌨️ User typing:', userId);

      runInAction(() => {
        // 기존 타임아웃이 있으면 취소
        const existingTimeout = this.typingTimeouts.get(userId);
        if (existingTimeout) {
          clearTimeout(existingTimeout);
        }

        // 타이핑 중인 사용자 추가
        this.typingUsers.add(userId);

        // 3초 후 타이핑 상태 제거
        const timeout = setTimeout(() => {
          runInAction(() => {
            this.typingUsers.delete(userId);
            this.typingTimeouts.delete(userId);
            console.log('⌨️ Typing timeout for user:', userId);
          });
        }, 3000);

        this.typingTimeouts.set(userId, timeout);
      });
    }
  };

  // 👇 추가: 타이핑 중인 사용자 확인
  get isOtherUserTyping() {
    return this.typingUsers.size > 0;
  }

  // 👇 추가: 타이핑 중인 사용자 이름 가져오기
  get typingUserName() {
    if (this.selectedChatRoom && this.typingUsers.size > 0) {
      return `${this.selectedChatRoom.userSummary.firstName}`;
    }
    return '';
  }

  private handleNewMessage = (messageData: any) => {
    console.log('📩 Processing new message:', messageData);
    console.log('📍 Current room:', this.selectedChatRoom?.roomKey);
    console.log('📍 Message room:', messageData.roomKey);

    // roomKey 필터링 (있을 때만 체크)
    if (
      messageData.roomKey &&
      this.selectedChatRoom &&
      messageData.roomKey !== this.selectedChatRoom.roomKey
    ) {
      console.log('⚠️ 다른 채팅방의 메시지 - 무시');
      return;
    }

    // senderId 또는 userId 처리
    const messageId = Number(messageData.messageId || Date.now());
    const userId = Number(messageData.userId || messageData.senderId || 0);
    const isMyMessage = userId === this.currentUserId;

    console.log('🔍 Message check:', {
      messageId,
      userId,
      senderId: messageData.senderId,
      currentUserId: this.currentUserId,
      isMyMessage,
      roomKey: messageData.roomKey,
    });

    // 👇 추가: 메시지가 오면 해당 사용자의 타이핑 상태 제거
    if (userId && this.typingUsers.has(userId)) {
      runInAction(() => {
        const timeout = this.typingTimeouts.get(userId);
        if (timeout) {
          clearTimeout(timeout);
          this.typingTimeouts.delete(userId);
        }
        this.typingUsers.delete(userId);
        console.log('⌨️ Typing cleared for user:', userId);
      });
    }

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
      reaction: messageData.reactions || messageData.reaction,
      sentAt:
        messageData.createdAt || messageData.sentAt || new Date().toISOString(),
    };

    console.log('✅ Transformed message:', message);

    const exists = this.messages.find(m => m.messageId === message.messageId);
    if (exists) {
      console.log('⚠️ Message already exists:', messageId);
      return;
    }

    runInAction(() => {
      this.messages.push(message);
      this.messages.sort(
        (a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime(),
      );
      console.log('📊 Total messages:', this.messages.length);
      console.log(
        '💬 Latest message:',
        this.messages[this.messages.length - 1]?.content,
      );
    });
  };

  private handleMessageReaction = (eventData: any) => {
    const messageId = Number(eventData.originId || eventData.messageId);
    const reactionType = Number(eventData.reactionType); // 👈 0~5 인덱스

    if (!messageId) return;

    runInAction(() => {
      const message = this.messages.find(m => m.messageId === messageId);
      if (message) {
        message.reaction = reactionType; // 👈 number로 저장
        console.log('❤️ Reaction added:', messageId, '→', reactionType);
      }
    });
  };

  get currentRoomMessages() {
    return this.messages;
  }

  get isConnected() {
    const {websocketStore} = require('@/stores/websocketStore');
    return websocketStore.isConnected;
  }

  clearMessages = () => {
    runInAction(() => {
      this.messages = [];
      console.log('🧹 Messages cleared');
    });
  };

  // 👇 추가: 채팅방 나갈 때 타이핑 상태도 정리
  clearTypingState = () => {
    runInAction(() => {
      // 모든 타임아웃 취소
      this.typingTimeouts.forEach(timeout => clearTimeout(timeout));
      this.typingTimeouts.clear();
      this.typingUsers.clear();
      console.log('🧹 Typing state cleared');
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
        console.log('➕ Message added:', message.messageId, message.content);
      }
    });
  };
}

export const chatStore = new ChatStore();

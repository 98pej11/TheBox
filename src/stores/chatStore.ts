import {makeAutoObservable, runInAction} from 'mobx';
import {ChatRoomResponse, Message} from '@/types/chat';
import {accountStore} from '@/stores/accountStore';

class ChatStore {
  selectedChatRoom: ChatRoomResponse | null = null;
  messages: Message[] = [];
  currentUserId: number | null = null;
  messageHandler: ((data: any) => void) | null = null;
  typingUsers: Set<number> = new Set();
  typingTimeouts: Map<number, NodeJS.Timeout> = new Map();
  replyTarget: Message | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  setSelectedChatRoom = (chatRoom: ChatRoomResponse) => {
    this.selectedChatRoom = chatRoom;
    // console.log('✅ 채팅방 선택됨:', chatRoom.roomKey);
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
      // console.log('✅ Current userId:', userId);
    }
  };

  subscribeToMessages = () => {
    if (this.messageHandler) {
      // console.log('⚠️ Already subscribed');
      return;
    }

    // console.log('📬 Subscribing to messages...');

    this.messageHandler = (data: any) => {
      // console.log('📩 chatStore received:', data);
      this.handleWebSocketMessage(data);
    };

    const {websocketStore} = require('@/stores/websocketStore');
    websocketStore.addMessageHandler(this.messageHandler);

    // console.log('✅ Subscribed to messages');
  };

  unsubscribeFromMessages = () => {
    if (this.messageHandler) {
      // console.log('📭 Unsubscribing from messages...');
      const {websocketStore} = require('@/stores/websocketStore');
      websocketStore.removeMessageHandler(this.messageHandler);
      this.messageHandler = null;
      // console.log('✅ Unsubscribed');
    }
  };

  handleWebSocketMessage = (data: any) => {
    // console.log('🎯 Handling message:', data.eventType);
    // console.log('📍 Current room:', this.selectedChatRoom?.roomKey);
    // console.log('📍 Message room:', data.roomKey);

    switch (data.eventType) {
      case 'SEND':
      case 'CHAT_MESSAGE':
      case 'MESSAGE':
        this.handleNewMessage(data); // 채팅방 메시지 기록
        // 알림도 항상 표시
        this.handleNotificationMessage(data);
        break;
      case 'REACTION':
        this.handleMessageReaction(data);
        break;
      case 'TYPING':
        this.handleTyping(data);
        break;
      default:
        // console.log('❓ Unknown event type:', data.eventType);
    }
  };

  private handleTyping = (data: any) => {
    const userId = Number(data.userId || 0);

    // 본인이 아닌 경우에만 처리
    if (userId && userId !== this.currentUserId) {
      // console.log('⌨️ User typing:', userId);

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
            // console.log('⌨️ Typing timeout for user:', userId);
          });
        }, 3000);

        this.typingTimeouts.set(userId, timeout);
      });
    }
  };

  get isOtherUserTyping() {
    return this.typingUsers.size > 0;
  }

  get typingUserName() {
    if (this.selectedChatRoom && this.typingUsers.size > 0) {
      return `${this.selectedChatRoom.userSummary.firstName}`;
    }
    return '';
  }

  private handleNewMessage = (messageData: any) => {
    // console.log('📩 Processing new message:', messageData);
    // console.log('📍 Current room:', this.selectedChatRoom?.roomKey);
    // console.log('📍 Message room:', messageData.roomKey);

    // roomKey 필터링 (있을 때만 체크)
    if (
      messageData.roomKey &&
      this.selectedChatRoom &&
      messageData.roomKey !== this.selectedChatRoom.roomKey
    ) {
      // console.log('⚠️ 다른 채팅방의 메시지 - 무시');
      return;
    }

    // userId로만 처리
    const messageId = Number(messageData.messageId || Date.now());
    const userId = Number(messageData.userId || 0);
    const isMyMessage = userId === this.currentUserId;

    // console.log('🔍 Message check:', {
    //   messageId,
    //   userId,
    //   currentUserId: this.currentUserId,
    //   isMyMessage,
    //   roomKey: messageData.roomKey,
    // });

    // 메시지가 오면 해당 사용자의 타이핑 상태 제거
    if (userId && this.typingUsers.has(userId)) {
      runInAction(() => {
        const timeout = this.typingTimeouts.get(userId);
        if (timeout) {
          clearTimeout(timeout);
          this.typingTimeouts.delete(userId);
        }
        this.typingUsers.delete(userId);
        // console.log('⌨️ Typing cleared for user:', userId);
      });
    }

    const message: Message = {
      messageId: messageId,
      userId: userId,
      isMyMessage: isMyMessage,
      messageType: messageData.messageType || 'TEXT',
      originTarget: messageData.originTarget || null, // 👈 빈 객체 대신 null
      content: messageData.content || '',
      reaction: messageData.reactions || messageData.reaction,
      createdAt: messageData.createdAt
        ? messageData.createdAt.includes('T')
          ? // 이미 ISO 형식이면 Z가 있는지 확인
            messageData.createdAt.endsWith('Z')
            ? messageData.createdAt
            : messageData.createdAt + 'Z'
          : // 공백 형식이면 T로 변환하고 Z 추가 (UTC로 해석)
            messageData.createdAt.replace(' ', 'T') + 'Z'
        : new Date().toISOString(),
    };

    // console.log('🕐 새 메시지 타임스탬프:', {
    //   content: message.content,
    //   createdAt: messageData.createdAt,
    //   formatted: message.createdAt,
    //   parsed: new Date(message.createdAt).getTime(),
    // });

    // console.log('✅ Transformed message:', message);

    const exists = this.messages.find(m => m.messageId === message.messageId);
    if (exists) {
      // console.log('⚠️ Message already exists:', messageId);
      return;
    }

    runInAction(() => {
      this.messages.push(message);

      // console.log(
      //   '📝 정렬 전 마지막:',
      //   this.messages[this.messages.length - 1]?.content,
      // );

      this.messages.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );

      // console.log(
      //   '📋 정렬 후 전체 메시지:',
      //   this.messages.map(m => ({
      //     content: m.content.substring(0, 10),
      //     createdAt: m.createdAt,
      //     timestamp: new Date(m.createdAt).getTime(),
      //   })),
      // );

      // console.log('📊 Total messages:', this.messages.length);
      // console.log(
      //   '💬 Latest message:',
      //   this.messages[this.messages.length - 1]?.content,
      // );
    });
  };

  private handleMessageReaction = (eventData: any) => {
    const messageId = Number(eventData.originId || eventData.messageId);
    const reactionType = Number(eventData.reactionType);

    if (!messageId) return;

    runInAction(() => {
      const message = this.messages.find(m => m.messageId === messageId);
      if (message) {
        message.reaction = reactionType;
        // console.log('❤️ Reaction added:', messageId, '→', reactionType);
      }
    });
  };

  private handleNotificationMessage = (data: any) => {
    const {chatToastStore} = require('@/stores/chatToastStore');
    const {friendsStore} = require('@/stores/friendsStore');
    const userId = Number(data.userId || 0);

    // 본인이 보낸 메시지는 알림 표시 안 함
    if (userId === this.currentUserId) {
      // console.log('⚠️ 본인 메시지 - 알림 표시 안 함');
      return;
    }

    // 현재 보고 있는 채팅방의 메시지는 알림 표시 안 함
    // if (
    //   this.selectedChatRoom &&
    //   data.roomKey === this.selectedChatRoom.roomKey
    // ) {
    //   console.log('⚠️ 현재 채팅방 메시지 - 알림 표시 안 함');
    //   return;
    // }

    // console.log('📢 알림용 메시지 수신:', data);

    // friendsStore에서 사용자 이름 가져오기
    const userName = friendsStore.getFriendName(userId);
    const profileUrl = friendsStore.getFriendImage(userId);

    // 채팅 토스트 알림 표시
    chatToastStore.showNotification({
      roomKey: data.roomKey,
      userId,
      userName,
      content: data.content,
      messageId: Number(data.messageId),
      profileUrl,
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
      // console.log('🧹 Messages cleared');
    });
  };

  clearTypingState = () => {
    runInAction(() => {
      // 모든 타임아웃 취소
      this.typingTimeouts.forEach(timeout => clearTimeout(timeout));
      this.typingTimeouts.clear();
      this.typingUsers.clear();
      // console.log('🧹 Typing state cleared');
    });
  };

  addMessage = (message: Message) => {
    runInAction(() => {
      const exists = this.messages.find(m => m.messageId === message.messageId);
      if (!exists) {
        this.messages.push(message);
        this.messages.sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        );
        // console.log('➕ Message added:', message.messageId, message.content);
      }
    });
  };

  setReplyTarget = (message: Message | null) => {
    this.replyTarget = message;
    // console.log('📝 답글 대상 설정:', message?.content);
  };

  clearReplyTarget = () => {
    this.replyTarget = null;
    // console.log('🧹 답글 대상 초기화');
  };
}

export const chatStore = new ChatStore();

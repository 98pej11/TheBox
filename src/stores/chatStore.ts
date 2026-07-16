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
    makeAutoObservable(this, {
      typingTimeouts: false,
    });
  }

  setSelectedChatRoom = (chatRoom: ChatRoomResponse) => {
    this.selectedChatRoom = chatRoom;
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
    }
  };

  subscribeToMessages = () => {
    if (this.messageHandler) {
      return;
    }

    this.messageHandler = (data: any) => {
      this.handleWebSocketMessage(data);
    };

    const {websocketStore} = require('@/stores/websocketStore');
    websocketStore.addMessageHandler(this.messageHandler);
  };

  unsubscribeFromMessages = () => {
    if (this.messageHandler) {
      const {websocketStore} = require('@/stores/websocketStore');
      websocketStore.removeMessageHandler(this.messageHandler);
      this.messageHandler = null;
    }
  };

  handleWebSocketMessage = (data: any) => {
    // 처리 실패 시 서버는 eventType 없이 {"error": "..."} 프레임만 보낸다
    if (!data?.eventType) {
      if (data?.error) {
        console.warn('WebSocket error frame:', data.error);
      }
      return;
    }

    switch (data.eventType) {
      case 'SEND':
        this.handleNewMessage(data);
        this.handleNotificationMessage(data);
        break;
      case 'REACTION':
        this.handleMessageReaction(data);
        break;
      case 'READ':
        this.handleReadEvent(data);
        break;
      case 'TYPING':
        this.handleTyping(data);
        break;
      default:
        break;
    }
  };

  private handleTyping = (data: any) => {
    const userId = Number(data.userId || 0);

    if (userId && userId !== this.currentUserId) {
      runInAction(() => {
        const existingTimeout = this.typingTimeouts.get(userId);
        if (existingTimeout) {
          clearTimeout(existingTimeout);
        }

        this.typingUsers.add(userId);

        const timeout = setTimeout(() => {
          runInAction(() => {
            this.typingUsers.delete(userId);
            this.typingTimeouts.delete(userId);
          });
        }, 3000);

        this.typingTimeouts.set(userId, timeout);
      });
    }
  };

  get isOtherUserTyping() {
    return this.typingUsers.size > 0;
  }

  private handleNewMessage = (messageData: any) => {
    const messageId = Number(messageData.messageId || Date.now());
    const userId = Number(messageData.userId || 0);
    const isMyMessage = userId === this.currentUserId;

    // 메시지가 오면 해당 사용자의 타이핑 상태 제거
    if (userId && this.typingUsers.has(userId)) {
      runInAction(() => {
        const timeout = this.typingTimeouts.get(userId);
        if (timeout) {
          clearTimeout(timeout);
          this.typingTimeouts.delete(userId);
        }
        this.typingUsers.delete(userId);
      });
    }

    const message: Message = {
      messageId,
      userId,
      isMyMessage,
      messageType: messageData.messageType || 'TEXT',
      originTarget: messageData.originTarget || null,
      content: messageData.content || '',
      reaction: messageData.reactions || messageData.reaction,
      createdAt: this.normalizeTimestamp(messageData.createdAt),
    };

    const exists = this.messages.find(m => m.messageId === message.messageId);
    if (exists) {
      return;
    }

    runInAction(() => {
      this.messages.push(message);
      this.messages.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );
    });

    // 방을 보고 있는 상태에서 받은 상대 메시지는 즉시 읽음 처리
    if (!isMyMessage && this.selectedChatRoom) {
      const {websocketStore} = require('@/stores/websocketStore');
      websocketStore.sendRead([messageId]);
    }
  };

  private handleMessageReaction = (eventData: any) => {
    const messageId = Number(eventData.messageId);
    const reaction = Number(eventData.reaction);

    if (!messageId) return;

    runInAction(() => {
      const message = this.messages.find(m => m.messageId === messageId);
      if (message) {
        // 서버 토글 규칙: isDelete=true면 기존 반응이 꺼진 것
        message.reaction = eventData.isDelete ? undefined : reaction;
      }
    });
  };

  private handleReadEvent = (eventData: any) => {
    const messageIds: number[] = Array.isArray(eventData.messageIds)
      ? eventData.messageIds.map(Number)
      : [];

    if (messageIds.length === 0) return;

    runInAction(() => {
      this.messages.forEach(message => {
        if (messageIds.includes(message.messageId)) {
          message.isRead = true;
        }
      });
    });
  };

  private handleNotificationMessage = (data: any) => {
    const userId = Number(data.userId || 0);

    // 본인이 보낸 메시지는 알림 표시 안 함 (서버는 보낸 사람에게도 브로드캐스트를 돌려준다)
    if (userId === this.currentUserId) {
      return;
    }

    // WebSocket은 현재 열려 있는 방에만 연결되므로, 방이 열려 있으면 그 방의 메시지다
    if (this.selectedChatRoom) {
      return;
    }

    const {chatToastStore} = require('@/stores/chatToastStore');
    const {friendsStore} = require('@/stores/friendsStore');

    const userName = friendsStore.getFriendName(userId);
    const profileUrl = friendsStore.getFriendImage(userId);

    chatToastStore.showNotification({
      roomKey: data.roomKey,
      userId,
      userName,
      content: data.content,
      messageId: Number(data.messageId),
      profileUrl,
    });
  };

  private normalizeTimestamp(createdAt: string | undefined): string {
    if (!createdAt) return new Date().toISOString();
    if (createdAt.includes('T')) {
      return createdAt.endsWith('Z') ? createdAt : createdAt + 'Z';
    }
    return createdAt.replace(' ', 'T') + 'Z';
  }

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
    });
  };

  clearTypingState = () => {
    runInAction(() => {
      this.typingTimeouts.forEach(timeout => clearTimeout(timeout));
      this.typingTimeouts.clear();
      this.typingUsers.clear();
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
      }
    });
  };

  setReplyTarget = (message: Message | null) => {
    this.replyTarget = message;
  };

  clearReplyTarget = () => {
    this.replyTarget = null;
  };
}

export const chatStore = new ChatStore();

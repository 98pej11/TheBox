import {makeAutoObservable, runInAction} from 'mobx';
import {ChatRoomResponse, Message} from '@/types/chat';
import {accountStore} from '@/stores/accountStore';
import {showToast} from '@/stores/toastStore';
import {t} from '@/i18n';

// 서버가 eventType 없이 {"error": "..."} 프레임으로 돌려주는 실패 사유 → 사용자 문구
const ERROR_MESSAGES: Record<string, string> = {
  'Cannot edit this message': t('이 메시지는 수정할 수 없습니다.'),
  'Cannot delete this message': t('이 메시지는 삭제할 수 없습니다.'),
  // 서버가 code 없이 문장만 보낼 때의 안전장치. code가 NOT_FRIEND면 handleNotFriend가 먼저 처리한다
  'Not friends': t('보낼 수 없어요'),
};

// 서버에 거절당해 앱에만 남는 메시지의 id — 서버 id(양수)와 겹치지 않게 음수로 센다
let failedMessageSeq = 0;

class ChatStore {
  selectedChatRoom: ChatRoomResponse | null = null;
  messages: Message[] = [];
  currentUserId: number | null = null;
  messageHandler: ((data: any) => void) | null = null;
  typingUsers: Set<number> = new Set();
  typingTimeouts: Map<number, ReturnType<typeof setTimeout>> = new Map();
  replyTarget: Message | null = null;
  // 수정 중인 메시지 — 있으면 입력창이 편집 모드로 전환된다
  editTarget: Message | null = null;
  // 보냈지만 아직 브로드캐스트를 못 받은 내 메시지 (보낸 순서). NOT_FRIEND가 오면 맨 앞이 거절된 것
  pendingSends: {content: string | null; messageType: Message['messageType']}[] = [];
  // 금지어로 거절된 내 글 — 입력창이 가져가 다시 채운다
  draftToRestore: string | null = null;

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
    // 처리 실패 시 서버는 eventType 없이 {"error": "..."} 프레임만 보낸다.
    // 브로드캐스트가 없으므로 알리지 않으면 화면이 그대로라 먹통처럼 보인다.
    if (!data?.eventType) {
      if (data?.error) {
        this.handleErrorFrame(String(data.error), data.code);
      }
      return;
    }

    switch (data.eventType) {
      case 'SEND':
        this.settlePendingSend(data);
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
      case 'POKE':
        this.settlePendingSend(data);
        this.handlePoke(data);
        this.handleNotificationMessage(data);
        break;
      case 'EDIT':
        this.handleMessageEdit(data);
        break;
      case 'DELETE':
        this.handleMessageDelete(data);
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

  // 같은 messageId로 재클릭이 오면 새 말풍선을 추가하지 않고 표시 시각만 갱신한다
  private handlePoke = (data: any) => {
    const messageId = Number(data.messageId);
    if (!messageId) return;

    const userId = Number(data.userId || 0);
    const isMyMessage = userId === this.currentUserId;

    runInAction(() => {
      const existing = this.messages.find(m => m.messageId === messageId);
      if (existing) {
        existing.updatedAt = this.normalizeTimestamp(data.updatedAt || data.createdAt);
        return;
      }

      const message: Message = {
        messageId,
        userId,
        isMyMessage,
        messageType: 'POKE',
        originTarget: null,
        content: null,
        createdAt: this.normalizeTimestamp(data.createdAt),
        updatedAt: this.normalizeTimestamp(data.updatedAt || data.createdAt),
      };
      this.messages.push(message);
      this.messages.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );
    });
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

  trackSend = (content: string | null, messageType: Message['messageType']) => {
    this.pendingSends.push({content, messageType});
  };

  // 내가 보낸 게 브로드캐스트로 돌아오면 성공한 것이라 대기열에서 뺀다
  private settlePendingSend = (data: any) => {
    if (Number(data.userId || 0) === this.currentUserId) {
      runInAction(() => {
        this.pendingSends.shift();
      });
    }
  };

  // 친구가 아니게 된 방(삭제·차단 구별 없음): 거절된 메시지를 "보낼 수 없어요"로 남기고,
  // 서버가 다음에 방 목록에서 주는 모양(isFriend: false, 이름·사진 숨김)으로 바꿔 입력창을 닫는다
  private handleNotFriend = () => {
    runInAction(() => {
      const rejected = this.pendingSends.shift();
      if (rejected) {
        this.messages.push({
          messageId: --failedMessageSeq,
          userId: this.currentUserId ?? 0,
          isMyMessage: true,
          messageType: rejected.messageType,
          originTarget: null,
          content: rejected.content,
          createdAt: new Date().toISOString(),
          failed: true,
        });
      }
      const room = this.selectedChatRoom;
      if (room) {
        room.userSummary = {
          userId: room.userSummary.userId,
          isFriend: false,
          firstName: null,
          lastName: null,
          profileImageUrl: null,
        };
      }
      this.editTarget = null;
      this.replyTarget = null;
    });
  };

  // 말풍선은 브로드캐스트를 받아야 그려지므로 남는 말풍선은 없다. 대기열 맨 앞(거절된 전송)만 빼고 글을 돌려준다.
  // shortcut: 수정(EDIT)이 거절된 경우는 대기열에 없어 안내만 한다 — 수정한 글을 되살리려면 수정 중인 내용을 따로 들고 있어야 함
  private handleBlockedWord = () => {
    showToast(t('사용할 수 없는 표현이 있어요'));
    runInAction(() => {
      const rejected = this.pendingSends.shift();
      if (rejected?.messageType === 'TEXT' && rejected.content) {
        this.draftToRestore = rejected.content;
      }
    });
  };

  takeDraftToRestore = () => {
    const draft = this.draftToRestore;
    this.draftToRestore = null;
    return draft;
  };

  // 수정/삭제 등이 거부되면 요청자에게만 error 프레임이 온다 — 알리고 편집 모드를 푼다
  private handleErrorFrame = (error: string, code?: string) => {
    if (code === 'NOT_FRIEND') {
      this.handleNotFriend();
      return;
    }
    if (code === 'BLOCKED_WORD') {
      this.handleBlockedWord();
      return;
    }

    showToast(ERROR_MESSAGES[error] ?? t('요청을 처리하지 못했습니다.'));

    // 수정이 거부됐는데 입력창이 편집 모드로 남아 있으면 계속 재전송하게 된다
    if (error === 'Cannot edit this message') {
      runInAction(() => {
        this.editTarget = null;
      });
    }
  };

  // 서버가 EDIT 브로드캐스트를 보내주면 본문을 갈아끼운다
  private handleMessageEdit = (eventData: any) => {
    const messageId = Number(eventData.messageId);
    if (!messageId) return;

    runInAction(() => {
      const message = this.messages.find(m => m.messageId === messageId);
      if (message) {
        message.content = String(eventData.content ?? message.content);
        // 서버 EDIT 브로드캐스트는 {eventType, messageId, content}뿐 —
        // 수정 시각은 안 주고, 목록 조회 시 isEdit(boolean)으로만 내려온다
        message.isEdit = true;
      }
      // 수정 중이던 메시지가 반영됐으면 편집 모드 해제
      if (this.editTarget?.messageId === messageId) {
        this.editTarget = null;
      }
    });
  };

  // 서버가 DELETE 브로드캐스트를 보내주면 tombstone으로 남긴다
  private handleMessageDelete = (eventData: any) => {
    const messageId = Number(eventData.messageId);
    if (!messageId) return;

    runInAction(() => {
      const message = this.messages.find(m => m.messageId === messageId);
      if (message) {
        message.isDelete = true;
      }
      if (this.editTarget?.messageId === messageId) {
        this.editTarget = null;
      }
      if (this.replyTarget?.messageId === messageId) {
        this.replyTarget = null;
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
      content: data.eventType === 'POKE' ? t('콕') : data.content,
      messageId: Number(data.messageId),
      profileUrl,
    });
  };

  // 서버는 +00:00처럼 오프셋을 이미 포함해서 보낸다 — dayjs.utc()가 그대로
  // 파싱하므로 변형하면 안 된다(과거엔 여기서 'Z'를 덧붙이다가 "...+00:00Z"
  // 같은 잘못된 문자열을 만들어 Invalid Date가 뜨는 버그가 있었다)
  private normalizeTimestamp(createdAt: string | undefined): string {
    return createdAt || new Date().toISOString();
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
      this.pendingSends = [];
      this.draftToRestore = null;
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
    // 답글과 수정은 동시에 진행할 수 없다
    if (message) this.editTarget = null;
  };

  clearReplyTarget = () => {
    this.replyTarget = null;
  };

  setEditTarget = (message: Message | null) => {
    this.editTarget = message;
    if (message) this.replyTarget = null;
  };

  clearEditTarget = () => {
    this.editTarget = null;
  };
}

export const chatStore = new ChatStore();

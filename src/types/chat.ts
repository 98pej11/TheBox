// types/chat.ts 또는 Chat.tsx 상단에
export interface ChatRoomResponse {
  chatRoomId: number;
  roomKey: string;
  userSummary: {
    userId: number;
    firstName: string;
    lastName: string;
    profileImageUrl: string;
  };
  messageInfo: {
    messageId: number;
    isRead: boolean;
    isMyMessage: boolean;
    isDelete: boolean;
    messageType: 'TEXT';
    content: string;
    sentAt: string;
  };
}

export interface Message {
  messageId: number;
  userId: number;
  isMyMessage: boolean;
  messageType: 'TEXT' | 'IMAGE' | 'FILE';
  originTarget: OriginTarget;
  content: string;
  reaction?: Reaction;
  sentAt: string;
}

export interface OriginTarget {
  originId: number;
  originType: string;
  originContent: string;
}

export interface Reaction {
  reactionId: number;
  reactionUserId: number;
  reactionType:
    | 'HEART'
    | 'SURPRISE'
    | 'SMILE'
    | 'LAUGH'
    | 'ANGRY'
    | 'THUMBS_UP';
}

export interface ChatUser {
  userId: string;
  nickname: string;
  status: 'ONLINE' | 'OFFLINE';
}

// 웹소켓으로 주고받을 메시지 포맷
export interface WebSocketMessage {
  type: 'SUBSCRIBE' | 'MESSAGE' | 'DELETE' | 'EDIT' | 'REACT' | 'LEAVE';
  roomKey?: string;
  messageId?: string;
  content?: string;
  messageType?: 'TEXT' | 'IMAGE' | 'FILE';
  reactionType?: string;
  authorization?: string;
}

export interface WebSocketEvent {
  type:
    | 'NEW_MESSAGE'
    | 'DELETE' // MESSAGE_DELETED 대신
    | 'EDIT' // MESSAGE_EDITED 대신
    | 'REACTION' // REACTION_ADDED/REMOVED 대신
    | 'USER_JOINED'
    | 'USER_LEFT';
  data: any;
}

// WebSocket 이벤트 핸들러 타입들 - DOM 타입과 구분
export type WSMessageHandler = (data: any) => void;
export type WSConnectionHandler = (connected: boolean) => void;
export type WSErrorHandler = (error: Event) => void;
export type MessageHandler = (event: WebSocketEvent) => void;

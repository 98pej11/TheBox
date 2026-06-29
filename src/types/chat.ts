export interface ChatRoomResponse {
  chatRoomId: number;
  roomKey: string;
  userSummary: {
    userId: number;
    firstName: string;
    lastName: string;
    profileImageUrl: string | null;
  };
  messageInfo: {
    messageId: number;
    isRead: boolean;
    isMyMessage: boolean;
    isDelete: boolean;
    messageType: 'TEXT' | 'IMAGE' | 'FILE';
    content: string;
    createdAt: string;
  };
}

export interface Message {
  messageId: number;
  userId: number;
  isMyMessage: boolean;
  messageType: 'TEXT' | 'IMAGE' | 'FILE';
  originTarget: OriginTarget | null;
  content: string;
  reaction?: number;
  createdAt: string;
}

export interface OriginTarget {
  originId: number;
  originType: 'TEXT' | 'POST';
  originContent: string;
}

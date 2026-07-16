export interface ChatRoomResponse {
  chatRoomId: number;
  roomKey: string;
  userSummary: {
    userId: number;
    firstName: string;
    lastName: string;
    profileImageUrl: string | null;
  };
  // 방에 메시지가 하나도 없으면 null
  lastMessage: {
    messageId: number;
    isRead: boolean;
    isMyMessage: boolean;
    isDelete: boolean;
    messageType: 'TEXT' | 'IMAGE' | 'VIDEO';
    content: string;
    createdAt: string;
  } | null;
}

export interface Message {
  messageId: number;
  userId: number;
  isMyMessage: boolean;
  messageType: 'TEXT' | 'IMAGE' | 'VIDEO';
  originTarget: OriginTarget | null;
  content: string;
  reaction?: number;
  isRead?: boolean;
  createdAt: string;
}

export interface OriginTarget {
  originId: number;
  originType: 'TEXT' | 'POST';
  originContent: string;
}

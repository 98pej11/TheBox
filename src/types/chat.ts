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
    messageType: 'TEXT' | 'IMAGE' | 'VIDEO' | 'POKE';
    content: string | null;
    createdAt: string;
  } | null;
}

export interface Message {
  messageId: number;
  userId: number;
  isMyMessage: boolean;
  messageType: 'TEXT' | 'IMAGE' | 'VIDEO' | 'POKE';
  originTarget: OriginTarget | null;
  content: string | null;
  reaction?: number;
  isRead?: boolean;
  createdAt: string;
  // POKE 재클릭 시 서버가 내려주는 갱신 시각 — 말풍선 위치는 그대로 두고 표시 시각만 이걸로 바꾼다
  updatedAt?: string;
}

export interface OriginTarget {
  originId: number;
  originType: 'TEXT' | 'POST';
  originContent: string;
}

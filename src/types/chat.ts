export interface ChatRoomResponse {
  chatRoomId: number;
  roomKey: string;
  userSummary: {
    userId: number;
    // 친구가 아니면(삭제·차단) false이고 이름·사진은 null로 온다. 앱이 직접 만든 방은 생략
    isFriend?: boolean;
    firstName: string | null;
    lastName: string | null;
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
  // 삭제된 메시지면 true — 본문(content)은 null로 내려오고 "삭제된 메시지입니다"를 표시
  isDelete?: boolean;
  // 수정된 메시지면 true — "수정됨" 표시. 서버는 수정 시각을 주지 않는다
  isEdit?: boolean;
  // 친구가 아니라 서버가 거절한(NOT_FRIEND) 내 메시지 — 서버 id가 없어 앱에만 남는다
  failed?: boolean;
}

export interface OriginTarget {
  originId: number;
  originType: 'TEXT' | 'POST';
  originContent: string;
}

// 게시물 반응 알림 관련 타입 정의

export interface PostReactionNotification {
  postId: number;
  totalCount: number;
  message: string;
  data: {
    emojis: number[]; // emoji ID 배열 [1, 2, 3, 1, 2, 3]
  };
  readStatus: boolean; // true: 읽음, false: 안읽음
  timeBetween: string; // "5 minutes ago", "just now" 등
}

export interface NotificationsResponse {
  data: PostReactionNotification[];
}

// SSE 실시간 이벤트 타입
export interface SSEPostReactionEvent {
  postId: number;
  fromUserId: number;
  emoji: number;
  message: string;
}

// 알림 읽음 처리 응답 타입
export interface MarkNotificationReadResponse {
  message: string;
}

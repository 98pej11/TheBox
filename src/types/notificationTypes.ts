// 게시물 반응 알림 관련 타입 정의

export interface NotificationFromUser {
  id: number;
  name: string;
}

// 알림 목록 조회용 타입 (GET /notifications)
export interface NotificationListPayload {
  postId: number;
  emojis: number[];
}

export interface Notification {
  groupId: string;
  category: string; // "INTERACTION"
  eventType: string; // "POST_REACTION"
  isRead: boolean;
  latestAt: string; // "2025-01-20T12:31:22Z"
  fromUsers: NotificationFromUser[];
  message: string; // "minsu 외 1명이 회원님의 게시물을 좋아했습니다?"
  payload: NotificationListPayload;
}

export interface NotificationsResponse {
  data: Notification[];
}

// SSE 실시간 이벤트 타입 (단일 알림)
export interface SSENotificationPayload {
  postId: number;
  emoji: number;
}

export interface SSENotification {
  notificationId: number;
  category: string;
  eventType: string;
  fromUser: NotificationFromUser;
  message: string;
  createdAt: string;
  isRead: boolean;
  payload: SSENotificationPayload;
}

// 알림 읽음 처리 응답 타입
export interface MarkNotificationReadResponse {
  message: string;
}

// 알림 삭제 응답 타입
export interface DeleteNotificationResponse {
  data: {
    groupId: string;
    isDeleted: boolean;
  };
}

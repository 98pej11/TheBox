export interface NotificationFromUser {
  id: number;
  name: string;
}

// 목록 조회 payload 타입
export interface PostReactionPayload {
  postId: number;
  reactionEmojis: number[];
  topReactionEmojis: number[];
}

export interface PostTagPayload {
  postId: number;
}

export interface FriendAcceptPayload {}

export interface PokePayload {
  chatRoomId: number;
}

export type NotificationPayload =
  | PostReactionPayload
  | PostTagPayload
  | FriendAcceptPayload
  | PokePayload;

// 알림 eventType 상수
export type NotificationEventType =
  | 'POST_REACTION'
  | 'POST_TAG'
  | 'FRIEND_ACCEPT'
  | 'POKE';

// 알림 목록 조회용 타입 (GET /notifications)
export interface Notification {
  groupId: string;
  category: string;
  eventType: NotificationEventType;
  isRead: boolean;
  latestAt: string;
  fromUsers: NotificationFromUser[];
  message: string;
  payload: NotificationPayload;
}

export interface NotificationsResponse {
  data: Notification[];
}

// SSE 실시간 이벤트 payload 타입
export interface SSEPostReactionPayload {
  postId: number;
  emoji: number;
}

export interface SSEPostTagPayload {
  postId: number;
}

export interface SSEFriendAcceptPayload {}

// SSE 실시간 이벤트 타입 (event: notification)
export interface SSENotification {
  notificationId: number;
  category: string;
  eventType: NotificationEventType;
  fromUser: NotificationFromUser;
  message: string;
  createdAt: string;
  isRead: boolean;
  payload: SSEPostReactionPayload | SSEPostTagPayload | SSEFriendAcceptPayload;
}

// 알림 읽음 처리 응답 타입
export interface MarkNotificationReadResponse {
  data: {
    groupId: string;
    isRead: boolean;
  };
}

// 알림 삭제 응답 타입
export interface DeleteNotificationResponse {
  data: {
    groupId: string;
    isDeleted: boolean;
  };
}

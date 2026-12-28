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

// 운영자가 보낸 문의 답변 — 답장 전문이 들어 있어 별도 상세 조회가 필요 없다
export interface InquiryRepliedPayload {
  replyText: string;
}

export type NotificationPayload =
  | PostReactionPayload
  | PostTagPayload
  | FriendAcceptPayload
  | PokePayload
  | InquiryRepliedPayload;

// 알림 eventType 상수
export type NotificationEventType =
  | 'POST_REACTION'
  | 'POST_TAG'
  | 'FRIEND_ACCEPT'
  | 'POKE'
  | 'INQUIRY_REPLIED';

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

export interface SSEInquiryRepliedPayload {
  replyText: string;
}

// SSE 실시간 이벤트 타입 (event: notification)
export interface SSENotification {
  notificationId: number;
  category: string;
  eventType: NotificationEventType;
  // 문의 답변(INQUIRY_REPLIED)은 운영자가 보내므로 보낸 사용자가 없다
  fromUser?: NotificationFromUser | null;
  message: string;
  createdAt: string;
  isRead: boolean;
  payload:
    | SSEPostReactionPayload
    | SSEPostTagPayload
    | SSEFriendAcceptPayload
    | SSEInquiryRepliedPayload;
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

// 알림 설정 (GET/PATCH /notifications/settings)
// - chatNotificationEnabled: 채팅 메시지 푸시 알림 on/off
// - activityNotificationEnabled: 반응/태그/친구수락 알림 푸시를 한 토글로 묶은 on/off
// - readReceiptsEnabled: 채팅 읽음 표시(isRead) 노출 여부 (상호 옵트인)
export interface NotificationSettings {
  chatNotificationEnabled: boolean;
  activityNotificationEnabled: boolean;
  readReceiptsEnabled: boolean;
  // 게시물 위치 저장 동의. 아직 묻지 않았으면 비어 있고, 서버는 true일 때만 게시물 위치를 저장한다
  locationCaptureEnabled?: boolean | null;
}

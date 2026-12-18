// 개발 서버 도메인. HTTP·SSE는 https, 채팅 WebSocket은 wss로 같은 도메인을 쓴다
export const API_BASE_URL = 'https://dev-api.joinonus.app';
export const WS_BASE_URL = 'wss://dev-api.joinonus.app';

// shortcut: 아직 호스팅 전이라 임시 주소다. web-landing/terms.html·privacy.html을 올린 뒤 실제 주소로 바꾼다
export const TERMS_URL = 'https://joinonus.app/terms';
export const PRIVACY_URL = 'https://joinonus.app/privacy';

export const API = {
  // 사용자
  SIGN_IN: '/users/sign-in',
  SIGN_UP: '/users/sign-up',
  REFRESH_TOKEN: '/users/refresh',
  GET_ME: '/users/me',
  UPDATE_ME: '/users/me',
  DELETE_ME: '/users/me',
  UPDATE_PASSWORD: '/users/me/password',
  EMAIL_VERIFICATION_SEND: '/users/verifications/email',
  EMAIL_VERIFICATION_CONFIRM: '/users/verifications/email/verify',
  // 비밀번호 찾기(로그아웃 상태): 코드 발송 → 위 CONFIRM으로 검증 → 10분 내 재설정
  PASSWORD_RESET_SEND_EMAIL: '/users/password-reset/email',
  PASSWORD_RESET: '/users/password-reset',

  // 게시물
  GET_MY_POSTS: (tab: string) => `/posts/my-page?tab=${tab}`,
  // 전체 피드는 /posts/all이 아니라 24시간 롤링 피드인 /posts/feed를 쓴다
  GET_POSTS_FEED: '/posts/feed',
  GET_POST_DETAIL: (postId: number) => `/posts/${postId}`,
  GET_DELETED_POSTS: '/posts/deleted',
  CREATE_POST: '/posts/create',
  SOFT_DELETE_POST: (postId: number) => `/posts/${postId}/soft-delete`,
  HARD_DELETE_POST: '/posts/hard-delete',
  RESTORE_POST: '/posts/restore',
  GET_FRIEND_POSTS: (id: number) => `/posts/my-page/friends/${id}`,

  // 반응
  GET_REACTIONS: (postId: number) => `/posts/${postId}/reacts`,
  PATCH_REACTION: (postId: number) => `/posts/${postId}/reacts`,

  // 파일 업로드
  PROFILE_IMAGE_PRESIGNED_URL: '/users/profile-image/presigned-url',
  POST_PRESIGNED_URL: '/posts/presigned-url',
  CHAT_FILE_PRESIGNED_URL: '/chat/files/presigned-url',

  // 친구
  GET_FRIENDS: '/friends/',
  ADD_FRIEND: (inviteToken: string) =>
    `/friends/add?invite_token=${inviteToken}`,
  DELETE_FRIEND: (id: number) => `/friends/${id}`,
  GET_FRIEND_PROFILE: (id: number) => `/friends/${id}/profile`,
  POST_INVITE: '/friends/invite',
  GET_INVITE_PREVIEW: '/friends/invite/preview',
  BLOCK_FRIEND: (friendId: number) => `/friends/${friendId}/block`,
  GET_BLOCKS: '/friends/blocks',
  DELETE_BLOCK: (userId: number) => `/friends/blocks/${userId}`,

  // 알림
  GET_NOTIFICATIONS: '/notifications/',
  NOTIFICATION_SETTINGS: '/notifications/settings',
  DELETE_NOTIFICATION: (groupId: string) => `/notifications/${groupId}`,
  PATCH_NOTIFICATION_READ: (groupId: string) => `/notifications/${groupId}`,
  POST_DEVICE_TOKEN: '/notifications/device-token',
  DELETE_DEVICE_TOKEN: '/notifications/device-token',

  // 채팅
  GET_CHAT_ROOMS: '/chat/rooms',
  CREATE_CHAT_ROOM: '/chat/rooms/create',
  ENTER_CHAT_ROOM: (roomId: number) => `/chat/rooms/${roomId}/enter`,
  LEAVE_CHAT_ROOM: (roomId: number) => `/chat/rooms/${roomId}/leave`,
  GET_CHAT_MESSAGES: (roomId: number, messageId: number | string) =>
    `/chat/rooms/${roomId}/messages/${messageId}`,

  // 캘린더
  GET_CALENDAR_DAY: '/calendar/day',
  GET_CALENDAR_MONTH: '/calendar/month',

  // 장소(지도)
  GET_PLACES: '/places/',
  GET_PLACE_VISITORS: '/places/visitors',
  GET_PLACE_POSTS: '/places/posts',
  // 게시물 작성 시 장소 선택 (카카오 로컬 API를 서버가 대신 호출)
  GET_NEARBY_PLACES: '/places/nearby',
  GET_PLACE_SEARCH: '/places/search',

  // 위시리스트
  GET_WISHLIST: '/wishlist/',
  CREATE_WISHLIST: '/wishlist/create',
  DELETE_WISHLIST: (itemId: number) => `/wishlist/${itemId}`,
  COMPLETE_WISHLIST: (itemId: number) => `/wishlist/${itemId}/complete`,

  // 피드백/문의
  FEEDBACK_CREATE: '/feedback/create',
  FEEDBACK_PRESIGNED_URL: '/feedback/presigned-url',

  // 신고
  REPORT_CREATE: '/reports/create',
  REPORT_PRESIGNED_URL: '/reports/presigned-url',
};

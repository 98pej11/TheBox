// GET /posts/feed — 24시간 롤링 피드 (사람별 그룹핑)

// 멤버가 24시간 창 안에 올린 개별 게시물
// 필드명은 서버 응답 그대로 — 임의로 바꾸면 조용히 undefined가 된다
export interface FeedPost {
  id: number;
  contentType: string;
  contentUrl: string;
  capturedAt: string | null;
  createdAt: string;
  locationName: string | null;
  placeId: string | null;
  text: string | null;
  hasReactions: boolean;
  // 뷰어 본인이 남긴 반응 (iconType 목록) — 상세 통계는 별도 조회
  myReactions: number[];
}

// 본인을 제외한 친구 1명 — posts가 비어있으면 24시간 내 미게시(블러 대상)
export interface FeedMember {
  userId: number;
  firstName: string;
  lastName: string;
  profileImageUrl: string | null;
  lastPostedAt: string | null;
  // 멤버 내 게시물은 서버가 시간순(오름차순)으로 준다
  posts: FeedPost[];
}

export interface FeedResponse {
  // 친구 중 올린 사람 수 (본인 제외)
  postedMemberCount: number;
  // 친구 총원 (본인 제외)
  totalMemberCount: number;
  // 뷰어 본인이 이 창 안에 게시했는지 — false면 BeReal식 게이팅(블러)
  viewer: {
    hasPosted: boolean;
  };
  // 본인 제외 친구 전원 — 올린 친구가 lastPostedAt 내림차순으로 앞쪽,
  // 안 올린 친구(posts: [], lastPostedAt: null)가 그 뒤에 이어진다
  members: FeedMember[];
}

// GET /posts/feed — 24시간 롤링 피드 (사람별 그룹핑)

// 멤버가 24시간 창 안에 올린 개별 게시물
export interface FeedCard {
  id: number;
  contentType: string;
  contentUrl: string;
  capturedAt: string | null;
  createdAt: string;
  locationName: string | null;
  text: string | null;
  hasReactions: boolean;
  // 뷰어 본인이 남긴 반응 (iconType 목록) — 상세 통계는 별도 조회
  myReactions: number[];
}

// 본인을 제외한 친구 1명 — cards가 비어있으면 24시간 내 미게시(블러 대상)
export interface FeedMember {
  userId: number;
  firstName: string;
  lastName: string;
  profileImageUrl: string | null;
  lastPostedAt: string | null;
  cards: FeedCard[];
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
  members: FeedMember[];
}

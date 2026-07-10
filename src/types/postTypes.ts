export interface PostContent {
  contentType: string;
  contentUrl: string;
  createdAt: string;
}

export interface Location {
  locationName: string;
  latitude: number;
  longitude: number;
}

export interface Post {
  id: number;
  userId: number;
  content: PostContent;
  location: Location;
  text: string;
  tagIds: number[];
  categories: string[];
  hasReactions: boolean;
}

export interface PostsResponse {
  next: string | null;
  previous: string | null;
  results: Post[];
}

export interface PostRequestData {
  contentUrl: string;
  location: {
    locationName: string;
    latitude: number;
    longitude: number;
  };
  text: string;
  tagIds: number[];
  categories: string[];
}

// 서버는 리액션 카운트를 노출하지 않는다 — 아이콘별 isMine만 내려준다
export interface ReactionStat {
  postId: number;
  hasReactions: boolean;
  reactions: {
    iconType: number;
    isMine: boolean;
  }[];
}

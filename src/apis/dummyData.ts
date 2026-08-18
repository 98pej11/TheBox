// 더미 데이터 - API 응답이 비어있을 때 화면 구성 확인용
// USE_DUMMY_DATA를 false로 바꾸면 더미 데이터 비활성화
export const USE_DUMMY_DATA = true;

// ⚠️ 개발용 로그인 우회 — 계정 없이 UI만 보려고 쓰는 스위치.
// true면 저장된 토큰이 없어도 로그인된 것처럼 취급해 메인 화면으로 진입한다.
// 실제 API는 토큰이 가짜라 401이 나므로 USE_DUMMY_DATA와 같이 켜야 화면이 채워진다.
// 커밋/배포 전 반드시 false로 되돌릴 것.
export const SKIP_LOGIN = true;

const DUMMY_PROFILE_IMAGES = [
  'https://i.pravatar.cc/150?img=1',
  'https://i.pravatar.cc/150?img=2',
  'https://i.pravatar.cc/150?img=3',
  'https://i.pravatar.cc/150?img=4',
  'https://i.pravatar.cc/150?img=5',
  'https://i.pravatar.cc/150?img=6',
  'https://i.pravatar.cc/150?img=7',
  'https://i.pravatar.cc/150?img=8',
];

const DUMMY_CONTENT_IMAGES = [
  'https://picsum.photos/seed/box1/400/400',
  'https://picsum.photos/seed/box2/400/400',
  'https://picsum.photos/seed/box3/400/400',
  'https://picsum.photos/seed/box4/400/400',
  'https://picsum.photos/seed/box5/400/400',
  'https://picsum.photos/seed/box6/400/400',
  'https://picsum.photos/seed/box7/400/400',
  'https://picsum.photos/seed/box8/400/400',
  'https://picsum.photos/seed/box9/400/400',
  'https://picsum.photos/seed/box10/400/400',
];

const DUMMY_VIDEO_URLS = [
  'https://picsum.photos/seed/vid1/400/400',
  'https://picsum.photos/seed/vid2/400/400',
];

// ─── 게시물 (Posts) ───

export const DUMMY_POSTS = {
  next: null,
  previous: null,
  results: [
    {
      id: 1,
      userId: 1,
      content: {
        contentType: 'image',
        contentUrl: DUMMY_CONTENT_IMAGES[0],
        createdAt: '2026-06-30T14:30:00Z',
      },
      location: {
        locationName: '서울 강남구 역삼동',
        latitude: 37.4979,
        longitude: 127.0276,
      },
      text: '오늘 카페에서 작업중! 날씨가 너무 좋다 ☀️',
      tagIds: [2, 3],
      categories: ['daily'],
      hasReactions: true,
    },
    {
      id: 2,
      userId: 2,
      content: {
        contentType: 'image',
        contentUrl: DUMMY_CONTENT_IMAGES[1],
        createdAt: '2026-06-29T18:45:00Z',
      },
      location: {
        locationName: '서울 마포구 연남동',
        latitude: 37.5665,
        longitude: 126.9234,
      },
      text: '연남동 산책하다가 발견한 맛집',
      tagIds: [1],
      categories: ['food'],
      hasReactions: true,
    },
    {
      id: 3,
      userId: 3,
      content: {
        contentType: 'video',
        contentUrl: DUMMY_VIDEO_URLS[0],
        createdAt: '2026-06-28T12:00:00Z',
      },
      location: {
        locationName: '서울 종로구 북촌',
        latitude: 37.5826,
        longitude: 126.9831,
      },
      text: '북촌 한옥마을 구경',
      tagIds: [],
      categories: ['travel'],
      hasReactions: false,
    },
    {
      id: 4,
      userId: 1,
      content: {
        contentType: 'image',
        contentUrl: DUMMY_CONTENT_IMAGES[2],
        createdAt: '2026-06-27T09:15:00Z',
      },
      location: {
        locationName: '서울 성동구 성수동',
        latitude: 37.5445,
        longitude: 127.0561,
      },
      text: '성수동 팝업스토어 다녀왔어요',
      tagIds: [2],
      categories: ['daily'],
      hasReactions: true,
    },
    {
      id: 5,
      userId: 4,
      content: {
        contentType: 'image',
        contentUrl: DUMMY_CONTENT_IMAGES[3],
        createdAt: '2026-06-26T20:30:00Z',
      },
      location: {
        locationName: '서울 용산구 이태원동',
        latitude: 37.5345,
        longitude: 126.9946,
      },
      text: '이태원에서 친구들이랑 저녁',
      tagIds: [1, 3, 5],
      categories: ['food', 'friends'],
      hasReactions: true,
    },
    {
      id: 6,
      userId: 5,
      content: {
        contentType: 'image',
        contentUrl: DUMMY_CONTENT_IMAGES[4],
        createdAt: '2026-06-25T16:00:00Z',
      },
      location: {
        locationName: '서울 송파구 잠실동',
        latitude: 37.5133,
        longitude: 127.1001,
      },
      text: '석촌호수 산책',
      tagIds: [],
      categories: ['daily'],
      hasReactions: false,
    },
    {
      id: 7,
      userId: 2,
      content: {
        contentType: 'image',
        contentUrl: DUMMY_CONTENT_IMAGES[5],
        createdAt: '2026-06-24T11:30:00Z',
      },
      location: {
        locationName: '서울 서초구 반포동',
        latitude: 37.5053,
        longitude: 126.9971,
      },
      text: '반포 한강공원에서 피크닉',
      tagIds: [1, 2],
      categories: ['daily'],
      hasReactions: true,
    },
    {
      id: 8,
      userId: 6,
      content: {
        contentType: 'image',
        contentUrl: DUMMY_CONTENT_IMAGES[6],
        createdAt: '2026-06-23T13:45:00Z',
      },
      location: {
        locationName: '제주 서귀포시',
        latitude: 33.2541,
        longitude: 126.5601,
      },
      text: '제주도 여행 첫째날! 바다가 너무 예뻐',
      tagIds: [],
      categories: ['travel'],
      hasReactions: true,
    },
  ],
};

// ─── 내 정보 (MyInfo) ───

export const DUMMY_MY_INFO = {
  id: 1,
  imageUrl: DUMMY_PROFILE_IMAGES[0],
  firstName: '은정',
  lastName: '박',
};

// ─── 내 프로필 (MyProfile) ───

export const DUMMY_MY_PROFILE = {
  userId: 1,
  loginId: 'eunjung@example.com',
  firstName: '은정',
  lastName: '박',
  email: 'eunjung@example.com',
  phoneNumber: '010-1234-5678',
  birthDay: '1998-01-11',
  profileImageUrl: DUMMY_PROFILE_IMAGES[0],
  profileMessage: '오늘도 화이팅! 💪',
  profileLink: 'https://instagram.com/eunjung',
};

// ─── 친구 목록 (Friends) ───

export const DUMMY_FRIEND_LIST = {
  userId: 1,
  friendCount: 6,
  friendList: [
    {id: 2, imageUrl: DUMMY_PROFILE_IMAGES[1], firstName: '수진', lastName: '김'},
    {id: 3, imageUrl: DUMMY_PROFILE_IMAGES[2], firstName: '민서', lastName: '이'},
    {id: 4, imageUrl: DUMMY_PROFILE_IMAGES[3], firstName: '하영', lastName: '최'},
    {id: 5, imageUrl: DUMMY_PROFILE_IMAGES[4], firstName: '지우', lastName: '정'},
    {id: 6, imageUrl: DUMMY_PROFILE_IMAGES[5], firstName: '서연', lastName: '한'},
    {id: 7, imageUrl: DUMMY_PROFILE_IMAGES[6], firstName: '유진', lastName: '윤'},
  ],
};

// ─── 채팅방 목록 (ChatRooms) ───

export const DUMMY_CHAT_ROOMS = [
  {
    chatRoomId: 1,
    roomKey: 'room-1-2',
    userSummary: {
      userId: 2,
      firstName: '수진',
      lastName: '김',
      profileImageUrl: DUMMY_PROFILE_IMAGES[1],
    },
    lastMessage: {
      messageId: 101,
      isRead: false,
      isMyMessage: false,
      isDelete: false,
      messageType: 'TEXT' as const,
      content: '내일 같이 밥 먹을래?',
      createdAt: '2026-06-30T10:30:00Z',
    },
  },
  {
    chatRoomId: 2,
    roomKey: 'room-1-3',
    userSummary: {
      userId: 3,
      firstName: '민서',
      lastName: '이',
      profileImageUrl: DUMMY_PROFILE_IMAGES[2],
    },
    lastMessage: {
      messageId: 102,
      isRead: true,
      isMyMessage: true,
      isDelete: false,
      messageType: 'TEXT' as const,
      content: '사진 보내줘!',
      createdAt: '2026-06-29T22:15:00Z',
    },
  },
  {
    chatRoomId: 3,
    roomKey: 'room-1-4',
    userSummary: {
      userId: 4,
      firstName: '하영',
      lastName: '최',
      profileImageUrl: DUMMY_PROFILE_IMAGES[3],
    },
    lastMessage: {
      messageId: 103,
      isRead: false,
      isMyMessage: false,
      isDelete: false,
      messageType: 'IMAGE' as const,
      content: DUMMY_CONTENT_IMAGES[7],
      createdAt: '2026-06-29T18:00:00Z',
    },
  },
  {
    chatRoomId: 4,
    roomKey: 'room-1-5',
    userSummary: {
      userId: 5,
      firstName: '지우',
      lastName: '정',
      profileImageUrl: DUMMY_PROFILE_IMAGES[4],
    },
    lastMessage: {
      messageId: 104,
      isRead: true,
      isMyMessage: false,
      isDelete: false,
      messageType: 'TEXT' as const,
      content: '주말에 시간 있어?',
      createdAt: '2026-06-28T14:20:00Z',
    },
  },
];

// ─── 채팅 메시지 (Chat Messages) ───

export const DUMMY_CHAT_MESSAGES = [
  {
    messageId: 90,
    userId: 2,
    isMyMessage: false,
    messageType: 'TEXT' as const,
    originTarget: null,
    content: '안녕! 오늘 뭐해?',
    createdAt: '2026-06-30T09:00:00Z',
  },
  {
    messageId: 91,
    userId: 1,
    isMyMessage: true,
    messageType: 'TEXT' as const,
    originTarget: null,
    content: '집에서 쉬고 있어~ 너는?',
    createdAt: '2026-06-30T09:05:00Z',
  },
  {
    messageId: 92,
    userId: 2,
    isMyMessage: false,
    messageType: 'TEXT' as const,
    originTarget: null,
    content: '나도! 심심한데 어디 갈까?',
    createdAt: '2026-06-30T09:10:00Z',
  },
  {
    messageId: 93,
    userId: 1,
    isMyMessage: true,
    messageType: 'TEXT' as const,
    originTarget: null,
    content: '좋아! 연남동 카페 가자',
    createdAt: '2026-06-30T09:12:00Z',
  },
  {
    messageId: 94,
    userId: 2,
    isMyMessage: false,
    messageType: 'IMAGE' as const,
    originTarget: null,
    content: DUMMY_CONTENT_IMAGES[8],
    createdAt: '2026-06-30T09:15:00Z',
  },
  {
    messageId: 95,
    userId: 2,
    isMyMessage: false,
    messageType: 'TEXT' as const,
    originTarget: null,
    content: '여기 어때? 지난번에 갔던 곳!',
    createdAt: '2026-06-30T09:16:00Z',
  },
  {
    messageId: 96,
    userId: 1,
    isMyMessage: true,
    messageType: 'TEXT' as const,
    originTarget: {
      originId: 95,
      originType: 'TEXT' as const,
      originContent: '여기 어때? 지난번에 갔던 곳!',
    },
    content: '오 좋아! 거기 케이크 맛있었잖아',
    createdAt: '2026-06-30T09:18:00Z',
  },
  {
    messageId: 97,
    userId: 2,
    isMyMessage: false,
    messageType: 'TEXT' as const,
    originTarget: null,
    content: '맞아 ㅎㅎ 그럼 2시에 만나자!',
    createdAt: '2026-06-30T09:20:00Z',
  },
  {
    messageId: 98,
    userId: 1,
    isMyMessage: true,
    messageType: 'TEXT' as const,
    originTarget: null,
    content: '응 좋아~ 이따 봐!',
    reaction: 1,
    createdAt: '2026-06-30T09:22:00Z',
  },
  {
    messageId: 101,
    userId: 2,
    isMyMessage: false,
    messageType: 'TEXT' as const,
    originTarget: null,
    content: '내일 같이 밥 먹을래?',
    createdAt: '2026-06-30T10:30:00Z',
  },
  {
    messageId: 102,
    userId: 2,
    isMyMessage: false,
    messageType: 'POKE' as const,
    originTarget: null,
    content: null,
    createdAt: '2026-06-30T10:45:00Z',
    updatedAt: '2026-06-30T10:45:00Z',
  },
];

// ─── 알림 (Notifications) ───

export const DUMMY_NOTIFICATIONS = {
  data: [
    {
      groupId: 'notif-1',
      category: 'POST',
      eventType: 'POST_REACTION' as const,
      isRead: false,
      latestAt: '2026-06-30T12:00:00Z',
      fromUsers: [
        {id: 2, name: '김수진'},
        {id: 3, name: '이민서'},
      ],
      message: '김수진님 외 1명이 회원님의 게시물에 반응했습니다.',
      payload: {
        postId: 1,
        reactionEmojis: [0, 1],
        topReactionEmojis: [0],
      },
    },
    {
      groupId: 'notif-2',
      category: 'POST',
      eventType: 'POST_TAG' as const,
      isRead: false,
      latestAt: '2026-06-29T18:30:00Z',
      fromUsers: [{id: 4, name: '최하영'}],
      message: '최하영님이 게시물에 회원님을 태그했습니다.',
      payload: {
        postId: 5,
      },
    },
    {
      groupId: 'notif-3',
      category: 'FRIEND',
      eventType: 'FRIEND_ACCEPT' as const,
      isRead: true,
      latestAt: '2026-06-28T10:00:00Z',
      fromUsers: [{id: 7, name: '윤유진'}],
      message: '윤유진님이 친구 요청을 수락했습니다.',
      payload: {},
    },
    {
      groupId: 'notif-4',
      category: 'POST',
      eventType: 'POST_REACTION' as const,
      isRead: true,
      latestAt: '2026-06-27T15:45:00Z',
      fromUsers: [
        {id: 5, name: '정지우'},
        {id: 6, name: '한서연'},
        {id: 3, name: '이민서'},
      ],
      message: '정지우님 외 2명이 회원님의 게시물에 반응했습니다.',
      payload: {
        postId: 4,
        reactionEmojis: [0, 2, 3],
        topReactionEmojis: [0, 2],
      },
    },
    {
      groupId: 'notif-5',
      category: 'POST',
      eventType: 'POST_REACTION' as const,
      isRead: true,
      latestAt: '2026-06-25T09:00:00Z',
      fromUsers: [{id: 2, name: '김수진'}],
      message: '김수진님이 회원님의 게시물에 반응했습니다.',
      payload: {
        postId: 7,
        reactionEmojis: [1],
        topReactionEmojis: [1],
      },
    },
    {
      groupId: 'notif-6',
      category: 'ACTIVITY',
      eventType: 'POKE' as const,
      isRead: false,
      latestAt: '2026-06-30T10:45:00Z',
      fromUsers: [{id: 2, name: '김수진'}],
      message: '김수진님이 콕 찔렀습니다.',
      payload: {
        chatRoomId: 1,
      },
    },
  ],
};

// ─── 캘린더 월별 (Calendar Month) ───

export const getDummyCalendarMonth = (year: number, month: number) => ({
  data: {
    year,
    month,
    days: [
      {date: `${year}-${String(month).padStart(2, '0')}-03`, count: 2},
      {date: `${year}-${String(month).padStart(2, '0')}-05`, count: 1},
      {date: `${year}-${String(month).padStart(2, '0')}-08`, count: 3},
      {date: `${year}-${String(month).padStart(2, '0')}-12`, count: 1},
      {date: `${year}-${String(month).padStart(2, '0')}-15`, count: 2},
      {date: `${year}-${String(month).padStart(2, '0')}-18`, count: 1},
      {date: `${year}-${String(month).padStart(2, '0')}-21`, count: 4},
      {date: `${year}-${String(month).padStart(2, '0')}-24`, count: 1},
      {date: `${year}-${String(month).padStart(2, '0')}-27`, count: 2},
      {date: `${year}-${String(month).padStart(2, '0')}-30`, count: 1},
    ],
  },
});

// ─── 캘린더 일별 (Calendar Day) ───

export const getDummyCalendarDay = (date: string) => ({
  data: {
    date,
    count: 2,
    posts: [
      {
        id: 1,
        userId: 1,
        contentUrl: DUMMY_CONTENT_IMAGES[0],
        createdAt: `${date}T10:30:00Z`,
      },
      {
        id: 4,
        userId: 1,
        contentUrl: DUMMY_CONTENT_IMAGES[2],
        createdAt: `${date}T15:00:00Z`,
      },
    ],
  },
});

// ─── 반응 (Reactions) ───

// 스펙: iconType 1~6, 카운트는 노출하지 않고 isMine만 반환
export const getDummyReaction = (postId: number) => ({
  postId,
  hasReactions: true,
  reactions: [
    {iconType: 1, isMine: true},
    {iconType: 2, isMine: false},
    {iconType: 3, isMine: false},
    {iconType: 4, isMine: false},
    {iconType: 5, isMine: false},
    {iconType: 6, isMine: false},
  ],
});

// ─── 친구 프로필 (Friend Profile) ───

export const getDummyFriendProfile = (id: number) => {
  const friends: Record<number, any> = {
    2: {
      userInfo: {firstName: '수진', lastName: '김', email: 'sujin@example.com', phoneNumber: '010-2222-3333', birthday: '1999-03-15'},
      userProfile: {profileMessage: '여행 좋아해요 ✈️', profileImageUrl: DUMMY_PROFILE_IMAGES[1], profileLink: 'https://instagram.com/sujin'},
    },
    3: {
      userInfo: {firstName: '민서', lastName: '이', email: 'minseo@example.com', phoneNumber: '010-3333-4444', birthday: '1998-07-22'},
      userProfile: {profileMessage: '사진 찍는 거 좋아합니다 📸', profileImageUrl: DUMMY_PROFILE_IMAGES[2], profileLink: ''},
    },
    4: {
      userInfo: {firstName: '하영', lastName: '최', email: 'hayoung@example.com', phoneNumber: '010-4444-5555', birthday: '2000-01-05'},
      userProfile: {profileMessage: '맛집 탐방중 🍕', profileImageUrl: DUMMY_PROFILE_IMAGES[3], profileLink: 'https://instagram.com/hayoung'},
    },
    5: {
      userInfo: {firstName: '지우', lastName: '정', email: 'jiwoo@example.com', phoneNumber: '010-5555-6666', birthday: '1999-11-30'},
      userProfile: {profileMessage: '운동 매일 하자 💪', profileImageUrl: DUMMY_PROFILE_IMAGES[4], profileLink: ''},
    },
    6: {
      userInfo: {firstName: '서연', lastName: '한', email: 'seoyeon@example.com', phoneNumber: '010-6666-7777', birthday: '1998-05-20'},
      userProfile: {profileMessage: '카페 투어 중 ☕', profileImageUrl: DUMMY_PROFILE_IMAGES[5], profileLink: 'https://instagram.com/seoyeon'},
    },
    7: {
      userInfo: {firstName: '유진', lastName: '윤', email: 'yujin@example.com', phoneNumber: '010-7777-8888', birthday: '2000-09-10'},
      userProfile: {profileMessage: '음악 듣는 중 🎵', profileImageUrl: DUMMY_PROFILE_IMAGES[6], profileLink: ''},
    },
  };
  return friends[id] || friends[2];
};

// ─── 게시물 상세 (Post Detail) ───

export const getDummyPostDetail = (postId: number) => {
  const post = DUMMY_POSTS.results.find(p => p.id === postId);
  return post || DUMMY_POSTS.results[0];
};

// ─── 친구 게시물 (Friend Posts) ───

export const getDummyFriendPosts = (friendId: number) => ({
  next: null,
  previous: null,
  results: DUMMY_POSTS.results.filter(p => p.userId === friendId),
});

// ─── 장소 핀 (Places) ───

export const DUMMY_PLACE_PINS = [
  {
    userId: 1,
    firstName: '은정',
    lastName: '박',
    profileImageUrl: DUMMY_PROFILE_IMAGES[0],
    placeId: '26338954',
    locationName: '서울 강남구 역삼동',
    latitude: 37.4979,
    longitude: 127.0276,
    visitCount: 3,
    latestContentUrl: DUMMY_CONTENT_IMAGES[0],
    lastPostedAt: '2026-06-30T14:30:00Z',
  },
  {
    userId: 2,
    firstName: '수진',
    lastName: '김',
    profileImageUrl: DUMMY_PROFILE_IMAGES[1],
    placeId: '11527624',
    locationName: '서울 마포구 연남동',
    latitude: 37.5665,
    longitude: 126.9234,
    visitCount: 1,
    latestContentUrl: DUMMY_CONTENT_IMAGES[1],
    lastPostedAt: '2026-06-29T18:45:00Z',
  },
  {
    userId: 1,
    firstName: '은정',
    lastName: '박',
    profileImageUrl: DUMMY_PROFILE_IMAGES[0],
    placeId: '19822453',
    locationName: '서울 성동구 성수동',
    latitude: 37.5445,
    longitude: 127.0561,
    visitCount: 6,
    latestContentUrl: DUMMY_CONTENT_IMAGES[2],
    lastPostedAt: '2026-06-27T09:15:00Z',
  },
  {
    userId: 4,
    firstName: '하영',
    lastName: '최',
    profileImageUrl: DUMMY_PROFILE_IMAGES[3],
    placeId: '21483920',
    locationName: '서울 용산구 이태원동',
    latitude: 37.5345,
    longitude: 126.9946,
    visitCount: 2,
    latestContentUrl: DUMMY_CONTENT_IMAGES[3],
    lastPostedAt: '2026-06-26T20:30:00Z',
  },
];

const DUMMY_PLACE_VISITORS: Record<string, any[]> = {
  '26338954': [
    {
      userId: 1,
      displayName: '박은정',
      profileImageUrl: DUMMY_PROFILE_IMAGES[0],
      postId: 1,
      latestContentUrl: DUMMY_CONTENT_IMAGES[0],
      tasteScore: 4.2,
    },
  ],
  '11527624': [
    {
      userId: 2,
      displayName: '김수진',
      profileImageUrl: DUMMY_PROFILE_IMAGES[1],
      postId: 7,
      latestContentUrl: DUMMY_CONTENT_IMAGES[1],
      tasteScore: 3.8,
    },
  ],
  '19822453': [
    {
      userId: 1,
      displayName: '박은정',
      profileImageUrl: DUMMY_PROFILE_IMAGES[0],
      postId: 4,
      latestContentUrl: DUMMY_CONTENT_IMAGES[2],
      tasteScore: 4.6,
    },
  ],
  '21483920': [
    {
      userId: 4,
      displayName: '최하영',
      profileImageUrl: DUMMY_PROFILE_IMAGES[3],
      postId: 5,
      latestContentUrl: DUMMY_CONTENT_IMAGES[3],
      tasteScore: 3.5,
    },
    {
      userId: 5,
      displayName: '정지우',
      profileImageUrl: DUMMY_PROFILE_IMAGES[4],
      postId: 6,
      tasteScore: 4.4,
      latestContentUrl: DUMMY_CONTENT_IMAGES[4],
    },
  ],
};

export const getDummyPlaceVisitors = (placeId: string) =>
  DUMMY_PLACE_VISITORS[placeId] || [];

const DUMMY_PLACE_POSTS: Record<string, any[]> = {
  '2:서울 마포구 연남동': [
    {
      id: 7,
      userId: 2,
      contentUrl: DUMMY_CONTENT_IMAGES[1],
      text: '연남동 산책하다가 발견한 맛집',
      tagIds: [1],
      createdAt: '2026-06-29T18:45:00Z',
    },
    {
      id: 17,
      userId: 2,
      contentUrl: DUMMY_CONTENT_IMAGES[5],
      text: '한 번 더 감',
      tagIds: [],
      createdAt: '2026-05-10T13:20:00Z',
    },
    {
      id: 27,
      userId: 2,
      contentUrl: DUMMY_CONTENT_IMAGES[8],
      text: '',
      tagIds: [],
      createdAt: '2026-04-02T11:00:00Z',
    },
  ],
  '4:서울 용산구 이태원동': [
    {
      id: 5,
      userId: 4,
      contentUrl: DUMMY_CONTENT_IMAGES[3],
      text: '이태원에서 친구들이랑 저녁',
      tagIds: [1, 3, 5],
      createdAt: '2026-06-26T20:30:00Z',
    },
    {
      id: 15,
      userId: 4,
      contentUrl: DUMMY_CONTENT_IMAGES[9],
      text: '',
      tagIds: [],
      createdAt: '2026-05-01T19:00:00Z',
    },
  ],
  '5:서울 용산구 이태원동': [
    {
      id: 6,
      userId: 5,
      contentUrl: DUMMY_CONTENT_IMAGES[4],
      text: '',
      tagIds: [],
      createdAt: '2026-06-25T21:00:00Z',
    },
  ],
};

export const getDummyPlacePosts = (userId: number, locationName: string) =>
  DUMMY_PLACE_POSTS[`${userId}:${locationName}`] || [];

// ─── 위시리스트 (Wishlist) ───

export const DUMMY_WISHLIST = [
  {
    id: 1,
    text: '제주도 가기',
    link: 'https://jeju.co.kr',
    locationName: null,
    latitude: null,
    longitude: null,
    completedPostId: null,
    completedAt: null,
    createdAt: '2026-07-09T12:00:00+00:00',
  },
  {
    id: 2,
    text: '그 피자집 가보기',
    link: null,
    locationName: '서울 마포구 연남동',
    latitude: 37.5665,
    longitude: 126.9234,
    completedPostId: null,
    completedAt: null,
    createdAt: '2026-07-05T09:30:00+00:00',
  },
  {
    id: 3,
    text: '한강 러닝',
    link: null,
    locationName: null,
    latitude: null,
    longitude: null,
    completedPostId: null,
    completedAt: null,
    createdAt: '2026-07-01T18:00:00+00:00',
  },
];

// ─── 24시간 롤링 피드 (GET /posts/feed) ───

// members에는 본인 제외 친구 전원이 들어간다 —
// 올린 친구가 lastPostedAt 내림차순으로 앞, 안 올린 친구(posts: [])가 뒤.
export const DUMMY_FEED = {
  postedMemberCount: 2,
  totalMemberCount: 4,
  viewer: {hasPosted: true},
  members: [
    {
      userId: 2,
      firstName: '수진',
      lastName: '김',
      profileImageUrl: DUMMY_PROFILE_IMAGES[1],
      lastPostedAt: '2026-08-18T09:40:00+09:00',
      posts: [
        {
          id: 101,
          contentType: 'image/jpeg',
          contentUrl: DUMMY_CONTENT_IMAGES[0],
          capturedAt: null,
          createdAt: '2026-08-18T08:10:00+09:00',
          locationName: '서울 마포구 연남동',
          placeId: '11527624',
          text: '아침 산책',
          hasReactions: true,
          myReactions: [1],
        },
        {
          id: 102,
          contentType: 'image/jpeg',
          contentUrl: DUMMY_CONTENT_IMAGES[1],
          capturedAt: null,
          createdAt: '2026-08-18T09:40:00+09:00',
          locationName: null,
          placeId: null,
          text: null,
          hasReactions: false,
          myReactions: [],
        },
      ],
    },
    {
      userId: 4,
      firstName: '하영',
      lastName: '최',
      profileImageUrl: DUMMY_PROFILE_IMAGES[3],
      lastPostedAt: '2026-08-18T07:05:00+09:00',
      posts: [
        {
          id: 103,
          contentType: 'image/jpeg',
          contentUrl: DUMMY_CONTENT_IMAGES[2],
          capturedAt: null,
          createdAt: '2026-08-18T07:05:00+09:00',
          locationName: '서울 용산구 이태원동',
          placeId: '21483920',
          text: '여기 분위기 좋다',
          hasReactions: false,
          myReactions: [],
        },
      ],
    },
    // 아래 둘은 24시간 내 미게시 — 칩이 흐려지고 블러 페이지가 뜬다
    {
      userId: 3,
      firstName: '민서',
      lastName: '이',
      profileImageUrl: DUMMY_PROFILE_IMAGES[2],
      lastPostedAt: null,
      posts: [],
    },
    {
      userId: 6,
      firstName: '서연',
      lastName: '한',
      profileImageUrl: null,
      lastPostedAt: null,
      posts: [],
    },
  ],
};

// ─── 삭제된 게시물 (Deleted Posts) ───

export const DUMMY_DELETED_POSTS = {
  next: null,
  previous: null,
  results: [
    {
      id: 100,
      userId: 1,
      content: {
        contentType: 'image',
        contentUrl: DUMMY_CONTENT_IMAGES[9],
        createdAt: '2026-06-20T10:00:00Z',
      },
      location: {
        locationName: '서울 강남구 청담동',
        latitude: 37.5247,
        longitude: 127.0474,
      },
      text: '삭제한 게시물 1',
      tagIds: [],
      categories: ['daily'],
      hasReactions: false,
    },
    {
      id: 101,
      userId: 1,
      content: {
        contentType: 'image',
        contentUrl: DUMMY_CONTENT_IMAGES[7],
        createdAt: '2026-06-18T14:20:00Z',
      },
      location: {
        locationName: '서울 중구 명동',
        latitude: 37.5636,
        longitude: 126.9869,
      },
      text: '삭제한 게시물 2',
      tagIds: [],
      categories: ['daily'],
      hasReactions: false,
    },
  ],
};

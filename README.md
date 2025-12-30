# TheBox

React Native 기반 소셜 미디어 애플리케이션입니다. 실시간 채팅, 알림, 게시물 관리 기능을 제공합니다.

## 기술 스택

- **프레임워크**: React Native 0.76.9
- **언어**: TypeScript
- **상태 관리**: MobX
- **네비게이션**: React Navigation v7
- **실시간 통신**:
  - WebSocket (STOMP) - 채팅
  - Server-Sent Events (SSE) - 알림
- **HTTP 클라이언트**: Axios
- **스타일링**: React Native StyleSheet

## 프로젝트 구조

```
src/
├── apis/                 # API 호출 함수
│   ├── axiosInstance1.ts # Axios 인스턴스 (인터셉터, 토큰 관리)
│   ├── getAllPosts.ts    # 전체 게시물 조회
│   ├── getPost.ts        # 내 게시물 조회
│   ├── getFriendPost.ts  # 친구 게시물 조회
│   ├── getReaction.ts    # 리액션 조회
│   ├── patchReaction.ts  # 리액션 수정
│   ├── postLogin.ts      # 로그인
│   ├── postSignup.ts     # 회원가입
│   └── ...
│
├── components/           # 재사용 가능한 컴포넌트
│   ├── Footer.tsx        # 하단 네비게이션
│   ├── KeyboardAvoidingWrapper.tsx
│   └── ...
│
├── hooks/                # 커스텀 훅
│   ├── useComments.ts    # 댓글 관련 로직
│   ├── useEmojiReactions.ts # 이모지 리액션 로직
│   └── ...
│
├── pages/                # 화면 컴포넌트
│   ├── allposts/         # 전체 피드
│   │   ├── AllPosts.tsx
│   │   └── PostItem.tsx
│   ├── chat/             # 채팅
│   │   ├── ChatList.tsx
│   │   └── ChatRoom.tsx
│   ├── login/            # 로그인/회원가입
│   │   ├── Login.tsx
│   │   └── Signup.tsx
│   ├── notifications/    # 알림
│   │   └── Notifications.tsx
│   ├── profile/          # 프로필
│   │   ├── MyProfile.tsx
│   │   ├── FriendProfile.tsx
│   │   └── PostList.tsx
│   └── ...
│
├── stores/               # MobX 스토어
│   ├── accountStore.ts   # 계정/인증 상태
│   ├── postStore.ts      # 게시물 상태
│   ├── chatStore.ts      # 채팅 상태
│   ├── postNotificationStore.ts # 알림 상태
│   └── ...
│
├── types/                # TypeScript 타입 정의
│   ├── navigationTypes.ts
│   ├── postTypes.ts
│   ├── notificationTypes.ts
│   └── ...
│
├── styles/               # 스타일 관련
│   └── colors.ts         # 테마 색상 (다크모드 지원)
│
├── statics/              # 정적 자원
│   └── icons/            # SVG 아이콘
│
└── navigation/           # 네비게이션 설정
    └── AppNavigator.tsx
```

## 주요 기능

### 1. 인증
- 로그인/회원가입
- JWT 토큰 기반 인증
- Axios 인터셉터를 통한 자동 토큰 첨부

### 2. 게시물 (Posts)
- 전체 피드 조회 (`AllPosts`)
- 내 게시물/멘션된 게시물 탭 (`PostList`)
- 친구 게시물 조회
- 무한 스크롤 페이지네이션
- 당겨서 새로고침 (Pull-to-refresh)

### 3. 리액션
- 이모지 리액션 지원 (❤️ 😊 🥳 😮 😍 🥲)
- 리액션 통계 조회
- 내 리액션 표시

### 4. 댓글
- 댓글 작성
- 실시간 댓글 목록

### 5. 채팅
- WebSocket (STOMP) 기반 실시간 채팅
- 채팅방 목록
- 1:1 채팅

### 6. 알림
- SSE (Server-Sent Events) 기반 실시간 알림
- 알림 목록 조회
- 스와이프하여 삭제
- 알림 그룹화

### 7. 프로필
- 내 프로필 조회/수정
- 친구 프로필 조회
- 팔로워/팔로잉 관리

## 설치 및 실행

### 사전 요구사항
- Node.js 18 이상
- React Native 개발 환경 설정 완료
- iOS: Xcode, CocoaPods
- Android: Android Studio, JDK

### 설치

```bash
# 의존성 설치
npm install

# iOS 전용: Pod 설치
cd ios && pod install && cd ..
```

### 실행

```bash
# Metro 번들러 시작
npm start

# iOS 실행
npm run ios

# Android 실행
npm run android
```

## API 엔드포인트

| 메소드 | 엔드포인트 | 설명 |
|--------|----------|------|
| POST | `/auth/login` | 로그인 |
| POST | `/auth/signup` | 회원가입 |
| GET | `/posts/all` | 전체 게시물 조회 |
| GET | `/posts/my` | 내 게시물 조회 |
| GET | `/posts/{userId}` | 특정 사용자 게시물 조회 |
| GET | `/reactions/{postId}` | 리액션 통계 조회 |
| PATCH | `/reactions/{postId}` | 리액션 추가/수정 |
| GET | `/notifications` | 알림 목록 조회 |
| DELETE | `/notifications/{groupId}` | 알림 삭제 |

## 상태 관리

MobX를 사용한 상태 관리 구조:

- **accountStore**: 사용자 인증 상태, 토큰 관리
- **postStore**: 게시물 목록, 로딩 상태, 리액션 통계
- **chatStore**: 채팅방 목록, 메시지, WebSocket 연결
- **postNotificationStore**: 알림 목록, SSE 연결

## 테마 지원

시스템 설정에 따른 다크모드 자동 전환을 지원합니다.

```typescript
const colorScheme = useColorScheme();
const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
```

## 문제 해결

빌드나 실행 중 문제가 발생하면 다음을 시도해보세요:

```bash
# 캐시 초기화 후 재실행
npm start -- --reset-cache

# iOS Pod 재설치
cd ios && pod deintegrate && pod install && cd ..

# node_modules 재설치
rm -rf node_modules && npm install
```

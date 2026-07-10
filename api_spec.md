# API Specification — TheBox

> **Source of truth:** Python/Django implementation  
> **Base URL:** `http://43.203.49.193:8080` (production)  
> **Auth:** `Authorization: Bearer {JWT}` on all endpoints unless noted  
> **Response envelope:** `{"data": ...}` on success, `{"error": "message"}` on failure  
> **예외 — 401:** 인증 실패는 DRF 기본 핸들러가 처리해 `{"detail": "..."}` 형식으로 온다 (`{"error"}` 아님)  
> **예외 — 429:** 익명 엔드포인트 스로틀 초과 시 DRF 기본 `{"detail": "..."}` 형식 (인증코드 5회/분, 로그인 10회/분, 그 외 익명 200회/일)  
> **Field naming:** camelCase in JSON, snake_case in DB/Python  
> **Last updated:** 2026-07-03

---

## Table of Contents

1. [Users & Auth](#users--auth)
2. [Posts](#posts)
3. [Files](#files)
4. [My Page](#my-page)
5. [Friends](#friends)
6. [Chat](#chat)
7. [Notifications](#notifications)
8. [Calendar](#calendar)
9. [Places](#places)
10. [Backlog](#backlog)

---

## Users & Auth

### `POST /users/verifications/email`

이메일 인증 코드를 발송한다. Celery + AWS SES 사용.

| Item | Detail |
|------|--------|
| Source | `users/view/send_verification.py` |
| Auth | None |

**Request Body**

| Field | Type | Required |
|-------|------|----------|
| email | string | Yes |

**Response 200**
```json
{ "data": null }
```

**Errors**

| Code | Condition |
|------|-----------|
| 400 | Invalid email format |
| 400 | 이미 인증 완료 + 가입된 이메일 ("This email is already registered") |
| 429 | 스로틀 초과 (5회/분) |

---

### `POST /users/verifications/email/verify`

인증 코드를 확인한다.

| Item | Detail |
|------|--------|
| Source | `users/view/verify_email.py` |
| Auth | None |

**Request Body**

| Field | Type | Required |
|-------|------|----------|
| email | string | Yes |
| verificationCode | string | Yes |

**Response 200**
```json
{ "data": null }
```

인증 코드는 5분 내 미사용 시 만료, 5회 오답 시 삭제된다 (재발송 필요).

**Errors**

| Code | Condition |
|------|-----------|
| 400 | Verification code does not match ("Invalid verification code") |
| 400 | Verification code has expired (5분 경과) |
| 400 | Too many failed attempts — 코드 삭제됨, 재발송 필요 |
| 404 | Verification record not found |
| 429 | 스로틀 초과 (5회/분) |

---

### `POST /users/sign-up`

회원가입. 이메일 인증 완료 후 사용 가능.

| Item | Detail |
|------|--------|
| Source | `users/view/sign_up.py` |
| Auth | None |

**Request Body**

| Field | Type | Required |
|-------|------|----------|
| loginId | string | Yes |
| password | string | Yes (길이 제약 없음 — 서버가 검증하지 않음) |
| firstName | string | Yes |
| lastName | string | Yes |
| phoneNumber | string | Yes |
| birthDay | string | Yes (YYYY-MM-DD) |
| termsAgreed | boolean | Yes (반드시 `true`) |

**Response 201**
```json
{ "data": { "userId": 1 } }
```

**Errors**

| Code | Condition |
|------|-----------|
| 400 | 필수 필드 누락 ("All fields are required") |
| 400 | `termsAgreed`가 `true`가 아님 ("Terms agreement is required") |
| 400 | Email not verified ("Email verification is required") |
| 400 | Login ID already exists ("This login ID is already in use") |

---

### `POST /users/sign-in`

로그인. Access Token + Refresh Token 발급.

| Item | Detail |
|------|--------|
| Source | `users/view/sign_in.py` |
| Auth | None |
| Token | Access 1hr / Refresh 2주 |

**Request Body**

| Field | Type | Required |
|-------|------|----------|
| loginId | string | Yes |
| password | string | Yes |

**Response 200**
```json
{
  "data": {
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

**Errors**

| Code | Condition |
|------|-----------|
| 400 | Invalid login ID or password (존재하지 않는 계정과 비밀번호 오류가 같은 메시지 — 계정 존재 노출 방지) |
| 400 | Account is deactivated / locked |
| 429 | 스로틀 초과 (10회/분) |

---

### `POST /users/refresh`

토큰 갱신. Refresh Token Rotation (구 토큰 블랙리스트 처리).

| Item | Detail |
|------|--------|
| Source | `users/view/refresh.py` |
| Auth | None |

**Request Body**

| Field | Type | Required |
|-------|------|----------|
| refreshToken | string | Yes |

**Response 200**
```json
{
  "data": {
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

**Errors**

| Code | Condition |
|------|-----------|
| 401 | Token invalid or expired |

---

### `GET /users/me`

내 프로필 조회.

| Item | Detail |
|------|--------|
| Source | `users/view/me.py` |
| Auth | Bearer JWT |

**Response 200**
```json
{
  "data": {
    "userId": 1,
    "loginId": "user@example.com",
    "firstName": "Gildong",
    "lastName": "Hong",
    "phoneNumber": "01012345678",
    "birthDay": "2000-01-01",
    "profileImageUrl": "https://...",
    "profileMessage": "Hello",
    "profileLink": null,
    "status": "ACTIVE",
    "lastLoggedAt": "2026-04-26T12:00:00Z",
    "createdAt": "2026-04-20T10:00:00Z"
  }
}
```

날짜/시각은 UTC (`Z` 접미). `profileImageUrl`/`profileMessage`/`profileLink`/`lastLoggedAt`은 값이 없으면 `null`.

---

### `PATCH /users/me`

내 프로필 수정. 업데이트 가능한 필드: `profileImageUrl`, `profileMessage`, `profileLink`.

| Item | Detail |
|------|--------|
| Source | `users/view/update_me.py` |
| Auth | Bearer JWT |

**Request Body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| profileImageUrl | string | No | CloudFront URL |
| profileMessage | string | No | 상태 메시지 |
| profileLink | string | No | 프로필 링크 |

**Response 200**
```json
{ "data": null }
```

**Errors**

| Code | Condition |
|------|-----------|
| 400 | 세 필드 중 어느 것도 없음 ("No valid fields provided") |
| 400 | 길이 초과 — `profileImageUrl` 2083자 / `profileMessage` 200자 / `profileLink` 500자 ("{field} must be at most {n} characters") |

---

### `GET /users/my-info`

내 계정 정보 조회. 동의 내역 포함.

| Item | Detail |
|------|--------|
| Source | `users/view/my_info.py` |
| Auth | Bearer JWT |

**Response 200**
```json
{
  "data": {
    "userId": 1,
    "loginId": "user@example.com",
    "phoneNumber": "01012345678",
    "birthDay": "2000-01-01",
    "createdAt": "2026-04-20T10:00:00+00:00",
    "consents": [
      {
        "type": "TERMS_OF_SERVICE",
        "agreed": true,
        "agreedAt": "2026-04-20T10:00:00+00:00"
      }
    ]
  }
}
```

---

### `POST /users/profile-image/presigned-url`

프로필 이미지 업로드용 S3 Presigned URL 발급.

| Item | Detail |
|------|--------|
| Source | `users/view/profile_image_presigned_url.py` |
| Auth | Bearer JWT |
| Expiry | 300 seconds (5 minutes) |

**Request Body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| contentType | string | Yes | `image/jpeg`, `image/png`, `image/heic`, `image/webp` |

**Response 200**

```json
{
  "data": {
    "uploadUrl": "https://s3.amazonaws.com/...",
    "imageUrl": "https://cdn.thebox.app/profiles/1/uuid.jpg",
    "expiresIn": 300
  }
}
```

**Flow:** Presigned URL로 S3에 PUT 업로드 → `imageUrl`을 `PATCH /users/me`의 `profileImageUrl`로 전달.

**Errors**

| Code | Condition |
|------|-----------|
| 400 | Unsupported content type |

---

## Posts

### `GET /posts/all`

전체 게시글 목록 (본인 + 친구, 커서 페이지네이션, 9개/페이지). 각 게시물의 `hasReactions`는 페이지 안의 게시물들만 조회해 채운다.

| Item | Detail |
|------|--------|
| Source | `boards/view/all_list.py` → `PostAllListView` |
| Pagination | CursorPagination, `ordering=-created_at`, `page_size=9` |

**Query Params**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| cursor | string | No | Opaque pagination cursor |

**Response 200**

```json
{
  "data": {
    "next": "cursor_string",
    "previous": null,
    "results": [
      {
        "id": 1,
        "userId": 42,
        "content": {
          "contentType": "image/jpeg",
          "contentUrl": "https://cdn.thebox.app/...",
          "createdAt": "2026-04-01T12:00:00+00:00"
        },
        "location": {
          "locationName": "Seoul",
          "latitude": 37.5665,
          "longitude": 126.9780
        },
        "text": "Hello",
        "tagIds": [1, 2],
        "categories": ["FOOD", "TRAVEL"],
        "hasReactions": true
      }
    ]
  }
}
```

> **주의**: `content`/`location`은 중첩 객체다 — 최상위에 `contentType`/`contentUrl`/`locationName` 같은 평탄한 필드는 없다. 게시물이 하나도 없으면 `results: []`인 빈 페이지가 온다 (에러 아님).

---

### `POST /posts/create`

게시글 작성. Request body는 `data` 키로 감싸야 한다.

| Item | Detail |
|------|--------|
| Source | `boards/view/create.py` → `PostCreateView` |

**Request Body**

```json
{
  "data": {
    "content": {
      "contentType": "image/jpeg",
      "contentUrl": "posts/42/2026/05/05/550e8400-e29b-41d4-a716-446655440000.jpg"
    },
    "shotAt": "2026-05-05T20:55:00+09:00",
    "mediaDuration": null,
    "frameCount": 1,
    "location": {
      "locationName": "Seoul",
      "latitude": 37.5665,
      "longitude": 126.9780
    },
    "text": "Hello",
    "tagIds": [1, 2],
    "categories": ["FOOD"]
  }
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| content.contentType | string | Yes | `image/jpeg`, `image/heic`, `image/png`, `video/mp4`, `video/quicktime` |
| content.contentUrl | string | Yes | **`POST /posts/presigned-url`이 발급한 `mediaKey` 그대로** (`posts/{내 userId}/...` 형식). CDN URL을 넣으면 "Invalid contentUrl" 400 |
| shotAt | string | Yes | ISO8601 촬영 시각. 현재 시각 기준 10분 이내 |
| mediaDuration | float | No | 영상 길이(초). 최대 5.0초. 이미지는 null |
| frameCount | int | No | 업로드 프레임 수 (1–3, 기본 1). 하루 3장 제한 |
| location.locationName | string | No | 장소명 |
| location.latitude | float | No | GPS 위도 |
| location.longitude | float | No | GPS 경도 |
| text | string | No | 캡션, max 50자 |
| tagIds | int[] | No | 태그된 친구 user ID 목록 |
| categories | string[] | No | e.g. `["FOOD", "TRAVEL"]` |

**Response 201**

```json
{
  "data": {
    "id": 1,
    "userId": 42,
    "content": {
      "contentType": "image/jpeg",
      "contentUrl": "posts/42/2026/05/05/550e8400-e29b-41d4-a716-446655440000.jpg",
      "createdAt": "2026-05-05T21:00:00+09:00"
    },
    "location": {
      "locationName": "Seoul",
      "latitude": 37.5665,
      "longitude": 126.9780
    },
    "text": "Hello",
    "tagIds": [1, 2],
    "categories": ["FOOD"]
  }
}
```

> **주의**: 생성 응답의 `content.contentUrl`은 요청에 보낸 **mediaKey 그대로**다 (CDN URL 아님) — 목록/상세 조회에서만 CDN URL로 변환돼 내려온다. `createdAt`은 이 응답에서만 KST(+09:00)로 온다.

**Errors**

| Code | Condition |
|------|-----------|
| 400 | 필수 필드 누락 (`content.contentType`/`content.contentUrl` 등) — "Missing required field: ..." |
| 400 | `frameCount`가 1~3 범위 밖 |
| 400 | `text` 50자 초과 / `location.locationName` 30자 초과 / `categories` 원소가 1~20자 문자열이 아님 |
| 400 | `tagIds`/`categories`가 배열이 아님 |
| 400 | `shotAt` 형식 오류 ("Invalid shotAt format, expected ISO8601") |
| 400 | `shotAt`이 현재 시각 기준 10분 벗어남(과거/미래 모두) ("Real-time photo required") |
| 400 | `mediaDuration` > 5.0 ("Video must be 5 seconds or shorter") |
| 400 | 일일 업로드 한도 초과 — 프레임 합산 (하루 3장) ("Daily upload limit reached (3 per day)") |
| 400 | `content.contentUrl`이 본인에게 발급된 media key가 아니거나 이미 사용됨 ("Invalid contentUrl" / "contentUrl has already been used") |
| 400 | `tagIds`에 친구가 아닌 사용자 포함 ("User {id} is not your friend") — 이 경우 게시물 생성 자체가 롤백됨 |
| 500 | 예기치 못한 서버 오류 |

---

### `GET /posts/<post_id>`

단일 게시글 조회 (리액션 요약 포함).

| Item | Detail |
|------|--------|
| Source | `boards/view/detail.py` → `PostDetailView` |
| Permission | Owner or friend of owner (`friends.services.check_friend`) |

**Path Params**

| Param | Type | Description |
|-------|------|-------------|
| post_id | int | Post ID |

**Response 200**

```json
{
  "data": {
    "id": 1,
    "userId": 42,
    "content": {
      "contentType": "image/jpeg",
      "contentUrl": "https://cdn.thebox.app/...",
      "createdAt": "2026-04-01T12:00:00+00:00"
    },
    "location": {
      "locationName": "Seoul",
      "latitude": 37.5665,
      "longitude": 126.9780
    },
    "text": "Hello",
    "tagIds": [1],
    "categories": ["FOOD"],
    "hasReactions": true
  }
}
```

**Errors**

| Code | Condition |
|------|-----------|
| 403 | Not a friend of this user ("Not a friend of this user") |
| 404 | Post not found or soft-deleted ("Post not found") |

---

### `GET /posts/<post_id>/reacts` / `PATCH /posts/<post_id>/reacts`

게시글 리액션 조회 (GET) 또는 토글 (PATCH).  
리액션 카운트는 노출하지 않는다 — 각 아이콘의 `isMine` 여부만 반환.

| Item | Detail |
|------|--------|
| Source | `boards/view/reaction.py` → `PostReactionView` |
| Permission | Owner or friend of owner (양방향 friend 체크 — `check_friend`) |

**PATCH Request Body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| iconType | int | Yes | 1–6 (이미 리액션된 경우 토글 삭제) |

**Response 200**

```json
{
  "data": {
    "postId": 1,
    "hasReactions": true,
    "reactions": [
      { "iconType": 1, "isMine": true },
      { "iconType": 2, "isMine": false },
      { "iconType": 3, "isMine": false },
      { "iconType": 4, "isMine": false },
      { "iconType": 5, "isMine": false },
      { "iconType": 6, "isMine": false }
    ]
  }
}
```

**Errors**

| Code | Condition |
|------|-----------|
| 400 | `iconType`이 1~6 범위 밖 (PATCH) — **DRF 시리얼라이저 검증 실패라 `{"error": ...}`가 아니라 `{"iconType": ["..."]}` 형식으로 옴** (이 엔드포인트만 예외) |
| 403 | Not a friend ("Not a friend") |
| 404 | Post not found (GET에서 삭제된/존재하지 않는 post_id) |
| 500 | 리액션 갱신 실패 (PATCH, 예기치 못한 오류) |

---

### `DELETE /posts/<post_id>/soft-delete`

게시글 소프트 삭제 (`is_delete=True`). **HTTP 메서드는 DELETE** (경로에 `soft-delete`가 있어도 PATCH 아님).

| Item | Detail |
|------|--------|
| Source | `boards/view/soft_delete.py` → `PostSoftDeleteView` |
| Permission | Owner only |

**Response 204** — 바디 없음.

**Errors**

| Code | Condition |
|------|-----------|
| 403 | 본인 게시물이 아님 ("You do not have permission to delete this post") |
| 404 | 게시물 없음 또는 이미 삭제됨 ("Post not found or already deleted") |

---

### `DELETE /posts/hard-delete`

게시글 영구 삭제. DB와 S3에서 완전 제거. 소프트 삭제된 게시글만 처리.

| Item | Detail |
|------|--------|
| Source | `boards/view/hard_delete.py` → `PostHardDeleteView` |
| Permission | Owner only (ownership check enforced) |

**Request Body**

| Field | Type | Required |
|-------|------|----------|
| post_ids | int[] | Yes |

**Response 200**

```json
{ "data": { "message": "3 post(s) have been permanently deleted." } }
```

**Errors**

| Code | Condition |
|------|-----------|
| 400 | `post_ids` must be a list / no IDs provided |
| 404 | 일부 id가 존재하지 않거나 소프트 삭제 상태가 아님 — 해당 id 목록을 에러 메시지에 포함 |
| 500 | S3 삭제 실패 ("Failed to delete files from storage" / 일부만 실패 시 "Failed to delete some files from storage") |

---

### `PATCH /posts/restore`

소프트 삭제된 게시글 복구 (`is_delete=False`). 본인 소유 게시물만 대상이 되고, 존재하지 않거나 남의 게시물 id는 조용히 무시된다 (에러 없이 스킵).

| Item | Detail |
|------|--------|
| Source | `boards/view/restore.py` → `PostRestoreView` |

**Request Body**

| Field | Type | Required |
|-------|------|----------|
| post_ids | int[] | Yes (snake_case — 이 필드만 예외적으로 camelCase가 아님) |

**Response 204** — 바디 없음.

**Errors**

| Code | Condition |
|------|-----------|
| 400 | `post_ids`가 비어있거나 배열이 아님 ("post_ids must be a non-empty list of integers") |

---

### `GET /posts/deleted`

인증된 사용자 본인의 소프트 삭제된 게시글 목록 (커서 페이지네이션, 9개/페이지). 응답 스키마는 `GET /posts/all`과 동일하되 `hasReactions` 필드는 없음(`PostGetSerializer` 사용).

| Item | Detail |
|------|--------|
| Source | `boards/view/deleted_list.py` → `DeletedPostListView` |

**Response 200**

```json
{
  "data": {
    "next": null,
    "previous": null,
    "results": [
      {
        "id": 5,
        "userId": 42,
        "content": { "contentType": "image/jpeg", "contentUrl": "https://cdn.thebox.app/...", "createdAt": "2026-04-01T12:00:00+00:00" },
        "location": { "locationName": null, "latitude": null, "longitude": null },
        "text": null,
        "tagIds": [],
        "categories": []
      }
    ]
  }
}
```

---

## Files

### `POST /posts/presigned-url`

게시글 미디어 업로드용 S3 Presigned URL 발급. 클라이언트가 S3에 직접 PUT.

| Item | Detail |
|------|--------|
| Source | `boards/view/post_presigned_url.py` → `PostPresignedUrlView` |
| Expiry | 300 seconds (5 minutes) |

**Request Body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| mediaType | string | Yes | `image` 또는 `video` |
| fileExtension | string | Yes | `jpg`, `heic`, `mp4`, `mov` |

**Response 200**

```json
{
  "data": {
    "uploadUrl": "https://s3.amazonaws.com/...",
    "mediaKey": "posts/42/2026/06/07/{uuid}.jpg",
    "expiresIn": 300
  }
}
```

`mediaKey`는 S3 객체 키다 (`posts/{user_id}/{YYYY}/{MM}/{DD}/{uuid}.{ext}`) — CDN 풀 URL이 아니다. `content.contentUrl`에는 이 `mediaKey`를 그대로 전달한다(서버가 응답 시점에 CDN URL로 변환).

**Flow:** Presigned URL로 S3 PUT → `mediaKey`를 그대로 `POST /posts/create`의 `content.contentUrl`로 사용.

**Errors**

| Code | Condition |
|------|-----------|
| 400 | `mediaType`/`fileExtension` 누락 |
| 400 | `mediaType`/`fileExtension` 조합 미지원 — 허용: `(image,jpg)`, `(image,heic)`, `(video,mp4)`, `(video,mov)` |

---

> **참고**: 과거 존재했던 `POST /posts/files/presigned-url` (레거시, `fileName`/`fileType` 방식) 엔드포인트는 **더 이상 코드에 존재하지 않는다** — 위 `POST /posts/presigned-url`만 사용한다.

### `POST /chat/files/presigned-url`

채팅 파일(이미지/영상) 업로드용 S3 Presigned URL 발급.

| Item | Detail |
|------|--------|
| Source | `chat/view/file_presigned_url.py` → `ChatFilePresignedUrlView` |
| Auth | Bearer JWT |
| Expiry | 300 seconds (5 minutes) |

**Request Body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| contentType | string | Yes | `image/jpeg`, `image/png`, `image/heic`, `image/webp`, `video/mp4`, `video/quicktime` |

**Response 200**

```json
{
  "data": {
    "uploadUrl": "https://s3.amazonaws.com/...",
    "fileUrl": "https://cdn.thebox.app/chat/1/uuid.jpg",
    "expiresIn": 300
  }
}
```

**Flow:** Presigned URL로 S3 PUT → `fileUrl`을 WebSocket `SEND` 이벤트의 `content`에 넣어 전송 (`messageType: "IMAGE"` 또는 `"VIDEO"`). **주의**: `ChatMessageAttachment`를 채우는 코드가 아직 없어 `attachments` 응답 필드는 항상 빈 배열이다 — 파일 URL은 `content`에 저장/표시한다.

**Errors**

| Code | Condition |
|------|-----------|
| 400 | Unsupported content type |

---

## My Page

### `GET /posts/my-page/`

인증된 사용자 본인의 게시글, **또는** 본인이 태그된 게시글 목록 (커서 페이지네이션, `tab` 쿼리 파라미터로 분기). 응답 스키마는 `GET /posts/deleted`와 동일 (`PostGetSerializer`, `hasReactions` 없음).

| Item | Detail |
|------|--------|
| Source | `boards/view/list.py` → `PostListView` |

**Query Params**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| tab | string | **Yes** | `my_post` → 본인 게시글. 그 외 값 → 본인이 태그된 게시글 |

**Errors**

| Code | Condition |
|------|-----------|
| 400 | `tab` 파라미터 누락 ("Query parameter 'tab' is required") |

---

### `GET /posts/my-page/friends/<friend_id>/`

특정 친구의 게시글 목록. 응답 스키마는 위와 동일.

| Item | Detail |
|------|--------|
| Source | `boards/view/friend_list.py` → `PostFriendListView` |
| Permission | `friend_id`와 친구 관계여야 함 (`friends.services.check_friend`) |

**Path Params**

| Param | Type |
|-------|------|
| friend_id | int |

**Errors**

| Code | Condition |
|------|-----------|
| 403 | Not friends with this user ("Not a friend of this user") |

---

## Friends

### `GET /friends/`

친구 목록 조회 (프로필 정보 포함).

| Item | Detail |
|------|--------|
| Source | `friends/view/list.py` → `FriendListView` |

**Response 200**

```json
{
  "data": {
    "userId": 42,
    "friendCount": 3,
    "friendList": [
      {
        "id": 7,
        "imageUrl": "https://cdn.thebox.app/avatar/7.jpg",
        "firstName": "Jane",
        "lastName": "Doe"
      }
    ]
  }
}
```

`imageUrl`은 프로필 이미지가 없으면 **빈 문자열 `""`** (`null` 아님). 탈퇴(`is_delete=True`)한 친구는 목록에서 제외된다.

---

### `POST /friends/invite`

친구 초대 토큰 생성. **사용자당 활성 토큰은 항상 1개뿐** — 새로 생성하면 기존 토큰이 즉시 대체된다 (`user_id` unique 제약). 3분 후 만료.

| Item | Detail |
|------|--------|
| Source | `friends/view/invite_create.py` → `InviteCreateView` |

**Response 201**
```json
{ "data": { "token": "550e8400-e29b-41d4-a716-446655440000" } }
```

---

### `POST /friends/add`

초대 토큰으로 친구 추가. 양방향 Friend 레코드 생성. 토큰은 1회용 — 성공적으로 소비되면 즉시 삭제된다.

| Item | Detail |
|------|--------|
| Source | `friends/view/add.py` → `FriendAddView` |

**Query Params**

| Param | Type | Required |
|-------|------|----------|
| invite_token | string | Yes |

**Response 201**

```json
{
  "data": {
    "friend": { "id": 7, "status": "created" }
  }
}
```

**Errors**

| Code | Condition |
|------|-----------|
| 400 | `invite_token` 누락, 존재하지 않는 토큰, 토큰 만료, 자기 자신 초대, 초대한 사람이 비활성 계정 |
| 409 | 이미 친구임 / 본인이 10명 한도 도달 / 초대한 사람이 10명 한도 도달 |

---

### `DELETE /friends/<friend_id>`

친구 삭제 (양방향 레코드 삭제).

| Item | Detail |
|------|--------|
| Source | `friends/view/delete.py` → `FriendDeleteView` |

**Response 200**

```json
{ "data": null }
```

**Errors**

| Code | Condition |
|------|-----------|
| 404 | 친구 관계가 존재하지 않음 ("Friend relation not found") |

---

### `GET /friends/check/<friend_id>`

친구 여부 확인.

| Item | Detail |
|------|--------|
| Source | `friends/view/check.py` → `FriendCheckView` |

**Response 200** — `{ "data": null }` (친구임)  
**Response 404** — `{ "error": "Not a friend" }`

---

### `GET /friends/<friend_id>/profile`

친구 프로필 조회.

> **프라이버시 결정 (2026-07-02):** 연락처 정보(이메일, 전화번호)는 친구에게도 노출하지 않는다. 생일은 유지 (친한 친구 간 의미 있는 정보).

| Item | Detail |
|------|--------|
| Source | `friends/view/friend_profile.py` → `FriendProfileView` |

**Response 200**
```json
{
  "data": {
    "userId": 2,
    "userInfo": {
      "firstName": "Jane", "lastName": "Doe",
      "birthDay": "2000-01-01"
    },
    "userProfile": {
      "profileImageUrl": "https://...", "profileMessage": "Hi"
    }
  }
}
```

---

## Post Comment → DM Flow

> **설계 결정 (2026-05-01):** 댓글 기능을 제공하지 않는다. 게시글에 반응하고 싶을 때는 1:1 DM으로 유도한다. Chat 모듈이 이를 지원한다.

**플로우:**

1. iOS에서 게시글 반응 버튼 탭
2. `POST /chat/rooms/create` 호출 (`friendId`: 게시글 작성자 ID)
   - 이미 방이 있으면 기존 방 반환
3. `POST /chat/rooms/<room_id>/enter`로 입장
4. WebSocket `ws/chat/{roomKey}/?token=JWT` 연결
5. `SEND` 이벤트로 메시지 전송 (`originType: "POST"`, `originId: <post_id>` 포함 가능)

---

## Chat

### `POST /chat/rooms/create`

1:1 채팅방 생성. 이미 존재하면 기존 방 반환.

| Item | Detail |
|------|--------|
| Source | `chat/view/room_create.py` |
| Auth | Required |

**Request Body**

| Field | Type | Required |
|-------|------|----------|
| friendId | integer | Yes |

**Response 201** (새로 생성) **또는 200** (이미 존재 — 기존 방 그대로 반환, 응답 바디 형태는 동일)
```json
{ "data": { "chatRoomId": 1, "roomKey": "550e8400-e29b-41d4-a716-446655440000" } }
```

**Errors**

| Code | Condition |
|------|-----------|
| 400 | `friendId` 누락 |
| 400 | `friendId`가 정수로 파싱 안 됨 |
| 400 | `friendId`가 본인 ID와 같음 |
| 400 | Not a friend |

---

### `GET /chat/rooms`

채팅방 목록 (마지막 메시지 포함).

| Item | Detail |
|------|--------|
| Source | `chat/view/room_list.py` |
| Auth | Required |

**Response 200**
```json
{
  "data": [
    {
      "chatRoomId": 1,
      "roomKey": "550e8400-e29b-41d4-a716-446655440000",
      "userSummary": {
        "userId": 2,
        "firstName": "Jane",
        "lastName": "Doe",
        "profileImageUrl": "https://cdn.thebox.app/profiles/2/photo.jpg"
      },
      "lastMessage": {
        "messageId": 10,
        "messageType": "TEXT",
        "content": "안녕",
        "isRead": false,
        "isMyMessage": true,
        "isDelete": false,
        "createdAt": "2026-05-03T21:00:00+00:00"
      }
    }
  ]
}
```

- 정렬: 마지막 메시지 시각 내림차순 (메시지 없는 방은 방 생성 시각 기준).
- `lastMessage`는 방에 메시지가 하나도 없으면 **`null`**.
- **최상위 `data`가 배열**이다 (`{"data": [...]}`) — 다른 목록 API처럼 객체로 감싸져 있지 않음.

---

### `POST /chat/rooms/<room_id>/enter`

채팅방 입장. 읽지 않은 메시지를 읽음 처리한다.

| Item | Detail |
|------|--------|
| Source | `chat/view/room_enter.py` |
| Auth | Required |

**Response 200**
```json
{ "data": {} }
```

**Errors**

| Code | Condition |
|------|-----------|
| 403 | Not a participant |
| 404 | Room not found |

---

### `DELETE /chat/rooms/<room_id>/leave`

채팅방 퇴장. participant `is_active=False` 처리 (방 자체는 삭제되지 않음 — 같은 상대와 `rooms/create`를 다시 호출하면 재활성화됨).

| Item | Detail |
|------|--------|
| Source | `chat/view/room_leave.py` |
| Auth | Required |

**Response 200**
```json
{ "data": {} }
```

**Errors**

| Code | Condition |
|------|-----------|
| 404 | Room not found |
| 404 | Participant not found (이미 나갔거나 참여한 적 없음) |

---

### `GET /chat/rooms/<room_id>/messages/<message_id>?size=N`

메시지 목록 조회. `message_id`**보다 작은** id를 최신순으로 `size`개 반환하는 커서 페이지네이션. 소프트 삭제된 메시지도 목록에 남되(제외되지 않음) `content`/`originTarget`/`attachments`만 가려진다.

| Item | Detail |
|------|--------|
| Source | `chat/view/message_list.py` |
| Auth | Required |

**Path Params**

| Param | Type | Description |
|-------|------|-------------|
| message_id | int | **필수, 커서 역할.** 최신 메시지부터 처음 불러올 때는 아주 큰 정수(예: `9223372036854775807`, BIGINT 최댓값)를 넣는다. 다음 페이지는 직전 응답의 가장 작은 `messageId`를 사용 |

**Query Parameters**

| Param | Type | Default |
|-------|------|---------|
| size | integer | 20 (1~50 범위) |

**Errors**

| Code | Condition |
|------|-----------|
| 400 | `size`가 정수가 아니거나 1~50 범위 밖 |
| 403 | 참여자가 아님 — **존재하지 않는 `room_id`도 이 에러로 옴 (404 아님)** |

**Response 200**
```json
{
  "data": [
    {
      "messageId": 9,
      "userId": 1,
      "isMyMessage": true,
      "messageType": "TEXT",
      "content": "안녕",
      "originTarget": null,
      "attachments": [],
      "reactions": [{ "reactionId": 1, "userId": 2, "reaction": 1 }],
      "isRead": true,
      "isEdit": false,
      "isDelete": false,
      "createdAt": "2026-05-03T20:59:00+00:00"
    }
  ]
}
```

- `content`: TEXT는 본문, IMAGE/VIDEO는 파일 CDN URL. 삭제된 메시지는 `null`.
- `attachments`: **현재 항상 빈 배열** — `ChatMessageAttachment`를 채우는 코드가 없음 (파일은 `content`에 URL로 저장).
- `originTarget`: 게시물 반응→DM 흐름에서만 `{"originId": <post_id>, "originType": "POST"}`, 그 외 `null`.

---

### WebSocket `ws/chat/<room_key>/?token=<JWT>`

실시간 채팅. JWT는 query parameter로 전달.

| Item | Detail |
|------|--------|
| Source | `chat/consumers.py` — `ChatConsumer` |
| Auth | `?token=JWT` query parameter |

**Close Codes**

| Code | Reason |
|------|--------|
| 4001 | Authentication failed |
| 4003 | Not a participant or room not found |

**Client → Server**

```json
{ "eventType": "SEND", "messageType": "TEXT", "content": "안녕", "originId": null, "originType": null }
{ "eventType": "EDIT", "messageId": 10, "content": "수정된 내용" }
{ "eventType": "DELETE", "messageId": 10 }
{ "eventType": "REACTION", "messageId": 10, "reaction": 1 }
{ "eventType": "READ", "messageIds": [8, 9, 10] }
{ "eventType": "TYPING" }
```

**Server → Client**

```json
{ "eventType": "SEND", "messageId": 11, "userId": 1, "messageType": "TEXT", "content": "안녕", "createdAt": "..." }
{ "eventType": "EDIT", "messageId": 10, "content": "수정된 내용" }
{ "eventType": "DELETE", "messageId": 10 }
{ "eventType": "REACTION", "messageId": 10, "userId": 2, "reaction": 1, "isDelete": false }
{ "eventType": "READ", "messageIds": [8, 9, 10] }
{ "eventType": "TYPING", "userId": 2 }
```

**동작 규칙:**
- 서버 브로드캐스트는 **보낸 사람 본인에게도** 돌아온다 — `userId`를 내 id와 비교해 판별.
- `SEND`: `messageType` 생략 시 `TEXT`. TEXT는 `content` 필수. IMAGE/VIDEO는 `content`에 presigned 업로드로 받은 `fileUrl`을 넣는다.
- `EDIT`: TEXT 타입 + 본인 메시지만 가능. 실패 시 브로드캐스트 없이 보낸 사람에게만 에러 프레임.
- `REACTION`: 유저당 메시지 하나에 반응 1개. 같은 값 재전송 = 토글. **다른 값 전송 시 기존 반응이 꺼진다** (`isDelete: true`) — 값 전환이 아님.
- 처리 실패/검증 실패 시 서버는 보낸 사람에게만 `{"error": "메시지"}` 프레임을 보낸다 (`eventType` 없음).

**오프라인 FCM 푸시:** 상대방이 WebSocket에 연결되어 있지 않으면 FCM 푸시를 발송한다. `chatNotificationEnabled=false`이면 발송 안 함. 이때 DB `Notification` 레코드는 생성되지 않는다 (푸시만 감).

---

## Notifications

### `GET /notifications/stream`

실시간 알림 Server-Sent Events (SSE) 스트림. 새 알림 하나당 이벤트 하나 (그룹핑은 클라이언트 책임 — `GET /notifications/`만 그룹핑된 형태로 준다).

| Item | Detail |
|------|--------|
| Source | `notifications/view/stream.py` → `NotificationStreamView` |
| Protocol | HTTP SSE (`text/event-stream`) |
| Auth | `Authorization: Bearer JWT` 헤더 (미인증/파싱 실패 시 401) |
| Channel | Redis `user_{user_id}_notifications` |

**Response (streaming)**

```
event: connection
data: {"status": "connected"}

event: notification
data: {
  "notificationId": 15,
  "category": "INTERACTION",
  "eventType": "POST_REACTION",
  "fromUser": { "id": 7, "name": "지호" },
  "message": "지호 reacted to your post.",
  "createdAt": "2026-07-01T12:00:00+00:00",
  "isRead": false,
  "payload": { "emoji": 1, "postId": 3 }
}
```

**Errors**

| Code | Condition |
|------|-----------|
| 401 | `{"error": "Authentication required"}` — JSON body, SSE 형식 아님 |

---

### `GET /notifications/`

알림 목록 조회. 30일 윈도우, `POST_REACTION`은 게시글 단위로 그루핑 (`groupId: POST_REACTION_{postId}`), 그 외 타입은 알림 1건당 1그룹 (`groupId: INDIVIDUAL_{notificationId}`). 본인이 유발한 알림(자기 반응 등)은 제외.

| Item | Detail |
|------|--------|
| Source | `notifications/view/list.py` → `NotificationListView` |

**Response 200**

```json
{
  "data": [
    {
      "groupId": "POST_REACTION_1",
      "category": "INTERACTION",
      "eventType": "POST_REACTION",
      "isRead": false,
      "latestAt": "2026-04-01T12:00:00Z",
      "fromUsers": [
        { "id": 7, "name": "지호" },
        { "id": 9, "name": "수아" }
      ],
      "message": "지호 and 수아 reacted to your post.",
      "payload": {
        "postId": 1,
        "reactionEmojis": [1, 3],
        "topReactionEmojis": [1, 3]
      }
    },
    {
      "groupId": "INDIVIDUAL_55",
      "category": "INTERACTION",
      "eventType": "POST_TAG",
      "isRead": true,
      "latestAt": "2026-04-01T10:00:00Z",
      "fromUsers": [{ "id": 7, "name": "지호" }],
      "message": "지호 tagged you in a post.",
      "payload": { "postId": 3 }
    }
  ]
}
```

> **주의**: 최상위에 `type`/`reactions`/`postId`/`createdAt` 필드는 없다 — `eventType`/`payload.postId`/`latestAt`을 사용한다. `message` 문구는 반응자 수에 따라 달라진다 (1명/2~3명/4~9명/10~14명/15명+ 5단계, `notifications/services.py:build_notification_message`).

---

### `PATCH /notifications/<group_id>`

알림 그룹 읽음 처리.

| Item | Detail |
|------|--------|
| Source | `notifications/view/status.py` → `NotificationStatusView` |

**Path Params**

| Param | Format | Example |
|-------|--------|---------|
| group_id | `POST_REACTION_{post_id}` 또는 `INDIVIDUAL_{notif_id}` | `POST_REACTION_1` |

**Response 200**

```json
{ "data": { "groupId": "POST_REACTION_1", "isRead": true } }
```

**Errors**

| Code | Condition |
|------|-----------|
| 400 | `group_id` 형식이 위 두 패턴에 맞지 않거나, 숫자 부분이 정수가 아님 |

---

### `DELETE /notifications/<group_id>`

알림 그룹 소프트 삭제.

| Item | Detail |
|------|--------|
| Source | `notifications/view/status.py` → `NotificationStatusView` |

**Response 200**

```json
{ "data": { "groupId": "POST_REACTION_1", "isDeleted": true } }
```

**Errors**

| Code | Condition |
|------|-----------|
| 400 | `group_id` 형식 오류 (PATCH와 동일) |

---

### `POST /notifications/device-token`

APNs 디바이스 토큰 등록 또는 재활성화. 같은 토큰이 다른 사용자에 등록돼 있으면 그 등록을 제거하고 현재 사용자로 옮긴다.

| Item | Detail |
|------|--------|
| Source | `notifications/view/device.py` → `DeviceTokenView` |

**Request Body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| token | string | Yes | APNs device token |
| platform | string | No | 기본값 `IOS` |

**Response 201** (신규 등록) **또는 200** (기존 토큰 재활성화)

```json
{ "data": { "token": "abc123...", "registered": true } }
```

**Errors**

| Code | Condition |
|------|-----------|
| 400 | `token` 누락 |

---

### `DELETE /notifications/device-token`

디바이스 토큰 비활성화 (로그아웃 / 푸시 해제). 본인이 등록한 토큰만 대상.

| Item | Detail |
|------|--------|
| Source | `notifications/view/device.py` → `DeviceTokenView` |

**Request Body**

| Field | Type | Required |
|-------|------|----------|
| token | string | Yes |

**Response 200**

```json
{ "data": { "token": "abc123...", "registered": false } }
```

**Errors**

| Code | Condition |
|------|-----------|
| 400 | `token` 누락 |
| 404 | 본인 소유의 해당 토큰을 찾을 수 없음 ("Token not found") |

---

### `PATCH /notifications/settings`

알림 설정 변경.

| Item | Detail |
|------|--------|
| Source | `notifications/view/settings.py` → `NotificationSettingsView` |
| Auth | Required |

**Request Body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| chatNotificationEnabled | boolean | No | 채팅 알림 푸시 |
| feedNotificationEnabled | boolean | No | 피드 관련 푸시 |

**Response 200**
```json
{
  "data": {
    "chatNotificationEnabled": true,
    "feedNotificationEnabled": false
  }
}
```

---

## Calendar

### `GET /calendar/month?year=YYYY&month=MM`

해당 월에 게시물이 존재하는 날짜와 개수 (본인 + 친구, UTC 일 기준).

| Item | Detail |
|------|--------|
| Source | `calendars/view/month.py` → `CalendarMonthView` |

**Response 200**
```json
{
  "data": {
    "year": 2026, "month": 7,
    "days": [ { "date": "2026-07-01", "count": 4 } ]
  }
}
```

**Response 400** — `year`/`month` 누락·정수 아님, `month` 범위(1-12) 초과

---

### `GET /calendar/day?year=YYYY&month=MM&day=DD`

해당 날짜의 게시물 목록 최신순 (본인 + 친구).

| Item | Detail |
|------|--------|
| Source | `calendars/view/day.py` → `CalendarDayView` |

**Response 200**
```json
{
  "data": {
    "date": "2026-07-01", "count": 1,
    "posts": [
      { "id": 41, "userId": 2, "contentUrl": "https://cdn...", "createdAt": "2026-07-01T21:03:00" }
    ]
  }
}
```

`createdAt`은 **UTC 기준, 오프셋 표기 없음** (`%Y-%m-%dT%H:%M:%S` 포맷) — 다른 API와 형식이 다르니 파싱 주의.

**Response 400** — 파라미터 누락·정수 아님·유효하지 않은 날짜

---

## Places

> 장소 탭 (지도 · 핀). 게시물의 `locationName`/`latitude`/`longitude`를 (사용자, 장소명) 단위로 집계하는 읽기 전용 API. **클러스터링 없음** (Feature Spec FT-008 명시) — 핀 하나 = (user, location_name) 하나, 서버가 원본 핀을 그대로 반환하고 클라이언트도 병합하지 않는다. 지도 SDK는 카카오맵(iOS).

### `GET /places`

본인 + 친구의 위치 게시물을 (사용자, 장소명)으로 집계한 지도 핀 목록. 핀 좌표는 그룹 내 최신 게시물 기준. 친구 필터 칩은 핀의 `userId`로 클라이언트에서 처리한다 (서버 파라미터 없음).

| Item | Detail |
|------|--------|
| Source | `places/view/pins.py` → `PlacePinsView` |
| 정렬 | `lastPostedAt` 내림차순 |
| 제외 | 위치 정보(장소명+좌표) 없는 게시물, 소프트 삭제 게시물 |

**Response 200**
```json
{
  "data": {
    "pins": [
      {
        "userId": 2,
        "firstName": "지호", "lastName": "김",
        "profileImageUrl": "https://cdn.../profiles/2/abc.jpg",
        "locationName": "성수 카페",
        "latitude": 37.5445, "longitude": 127.0561,
        "postCount": 3,
        "lastPostedAt": "2026-06-28T12:03:00+00:00"
      }
    ]
  }
}
```

---

### `GET /places/posts?userId=2&locationName=성수 카페`

핀 탭 시 — 한 사용자의 한 장소 게시물 목록 최신순. `createdAt`으로 캘린더 day 화면 점프 가능.

| Item | Detail |
|------|--------|
| Source | `places/view/place_posts.py` → `PlacePostsView` |

**Response 200**
```json
{
  "data": {
    "userId": 2,
    "locationName": "성수 카페",
    "posts": [
      {
        "id": 41, "userId": 2,
        "contentUrl": "https://cdn.../posts/2/2026/06/28/uuid.jpg",
        "text": "오늘도 왔다",
        "tagIds": [3],
        "createdAt": "2026-06-28T12:03:00+00:00"
      }
    ]
  }
}
```

**Response 400** — `locationName` 누락, `userId` 정수 아님  
**Response 403** — `userId`가 본인도 친구도 아님 (`{"error": "Not a friend"}`)

---

## Backlog

### Convert Synchronous APIs to Asynchronous Where Possible

| Endpoint | Reason | Priority |
|----------|--------|----------|
| `POST /posts/create` | Django signals trigger DB writes + Redis publish synchronously | High |
| `POST /posts/presigned-url` | S3 API call; I/O bound | Medium |
| `GET /notifications/` | 30-day DB scan + aggregation per request | Medium |

### Refactoring Opportunities

| Item | Detail |
|------|--------|
| Friend limit enforcement | Add `CHECK` constraint or model validator for max 10 friends |
| ~~Notification formatter~~ | ✅ 완료 (2026-07-02) — `notifications/services.build_notification_message`가 SSE/푸시/목록 문구의 단일 소스 |
| Hard delete S3 key extraction | Tightly coupled to CloudFront URL format; extract to utility |

### Performance Improvements

| Item | Detail |
|------|--------|
| Notification list N+1 | Add `(to_user_id, is_deleted, created_at)` composite index on `notification` table |
| DeviceToken lookup | Add composite index `(user_id, is_active)` |
| ~~Post list~~ | ✅ 완료 — `prefetch_related`(tags/categories) 적용 |
| Chat message list | Cursor index on `(chat_room_id, id)` for large message history |

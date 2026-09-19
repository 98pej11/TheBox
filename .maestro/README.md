# Maestro E2E 테스트

RN 네이티브 앱이라 Playwright는 쓸 수 없어서, 시뮬레이터에서 앱을 실제로 조작·검증하는 [Maestro](https://maestro.dev)를 사용합니다.

## 최초 세팅 (1회)

```bash
# 1. Maestro CLI
curl -Ls "https://get.maestro.mobile.dev" | bash

# 2. Java 17 (Maestro 요구사항, 기존 Java 버전은 그대로 둬도 됨)
brew install openjdk@17

# 3. 시뮬레이터에 앱 빌드
npm run ios
```

## 실행

Metro 번들러가 떠 있어야 합니다 (`npm start`).

```bash
npm run e2e:smoke                      # smoke-feed.yaml 실행
npm run e2e -- .maestro/원하는파일.yaml   # 특정 플로우 실행
```

로그인 플로우는 계정을 환경변수로 주입합니다.

```bash
TEST_EMAIL="..." TEST_PASSWORD="..." npm run e2e -- .maestro/login-to-feed.yaml
```

## 플로우 목록

| 파일 | 내용 | 상태 |
| --- | --- | --- |
| `smoke-feed.yaml` | 피드 화면 렌더링 확인 (Footer "마이" 탭) | 통과 (단, 더미 데이터 기준 — 아래 참고) |
| `smoke-home.yaml` | 로그아웃 상태에서 Home 화면 노출 확인 | 미검증 (`SKIP_LOGIN=true`라 실행 불가) |
| `login-to-feed.yaml` | Home → 로그인 → 피드 진입 전체 플로우 | 미검증 (`SKIP_LOGIN=true`라 실행 불가) |

## ⚠️ SKIP_LOGIN 때문에 로그인 플로우는 아직 검증 불가

`src/apis/dummyData.ts`에 개발용 플래그가 켜져 있습니다.

```ts
export const USE_DUMMY_DATA = true;
export const SKIP_LOGIN = true;
```

`SKIP_LOGIN=true`면 앱이 로그인 화면을 건너뛰고 더미 계정 세션으로 바로 피드에 진입합니다. 그래서:

- `smoke-home.yaml`은 Home 화면 자체가 안 떠서 실패합니다 (앱 버그가 아님)
- `smoke-feed.yaml`이 통과하는 것은 **더미 UI가 렌더링됐다는 의미**이지, 실제 로그인 흐름을 검증한 게 아닙니다

실제 로그인 플로우를 테스트하려면 두 플래그를 `false`로 바꾸고 앱을 다시 빌드한 뒤 실행하세요.

## 참고

- iOS bundle id는 `com.eunjung.thebox` (`app.json`의 `com.thebox.app`과 다름 — Xcode 프로젝트 값 기준)
- Android는 아직 미설정 — `android/app/build.gradle`의 `applicationId`가 `com.project`로 `app.json`과 어긋나 있어 동기화가 필요합니다.

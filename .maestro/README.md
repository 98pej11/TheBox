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

로그인 플로우는 계정을 `-e`로 주입합니다. 셸 환경변수(`TEST_EMAIL=... npm run e2e`)는 Maestro 플로우에 전달되지 않아 입력칸에 `undefined`가 들어갑니다.

```bash
npm run e2e -- -e TEST_EMAIL="..." -e TEST_PASSWORD="..." .maestro/login-to-feed.yaml
```

## 플로우 목록

| 파일 | 내용 | 상태 |
| --- | --- | --- |
| `smoke-feed.yaml` | 피드 화면 렌더링 확인 (Footer "마이" 탭) | 로그인된 상태 필요 |
| `smoke-home.yaml` | 로그아웃 상태에서 Home 화면 노출 확인 | 미검증 |
| `login-to-feed.yaml` | Home → 로그인 → 피드 진입 전체 플로우 | 검증됨 (2026-10-22, iPhone 16 Pro 시뮬레이터) |

## 참고

- iOS bundle id는 `com.eunjung.thebox` (`app.json`의 `com.thebox.app`과 다름 — Xcode 프로젝트 값 기준)
- Android는 아직 미설정 — `android/app/build.gradle`의 `applicationId`가 `com.project`로 `app.json`과 어긋나 있어 동기화가 필요합니다.

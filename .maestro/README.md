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
| `smoke-feed.yaml` | 로그인된 상태에서 피드 진입 확인 (Footer "마이" 탭) | 통과 확인됨 |
| `smoke-home.yaml` | 로그아웃 상태에서 Home 화면 노출 확인 | 미검증 |
| `login-to-feed.yaml` | Home → 로그인 → 피드 진입 전체 플로우 | 미검증 |

## 참고

- iOS bundle id는 `com.eunjung.thebox` (`app.json`의 `com.thebox.app`과 다름 — Xcode 프로젝트 값 기준)
- 시뮬레이터에 로그인 세션이 남아있으면 `smoke-home.yaml`은 실패합니다. 버그가 아니라 Home이 아닌 피드로 바로 진입하기 때문입니다.
- Android는 아직 미설정 — `android/app/build.gradle`의 `applicationId`가 `com.project`로 `app.json`과 어긋나 있어 동기화가 필요합니다.

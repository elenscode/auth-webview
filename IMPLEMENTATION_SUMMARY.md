# 구현 요약

요청하신 인증 시스템을 완전히 구현했습니다.

## 구현된 기능

### 1. 초기 진입 시 인증 페이지 자동 리디렉션 ✅
- 앱 시작 시 자동으로 `/auth` 페이지로 이동
- 인증되지 않은 상태에서는 항상 인증 페이지로 리디렉션
- 인증 완료 후 `/home` 페이지로 자동 이동

### 2. Webview를 통한 Cookie 감지 ✅
- **Rust 백엔드 (`src-tauri/src/lib.rs`)**:
  - `open_auth_webview` 커맨드: 인증 URL을 새 웹뷰 창에서 열기
  - JavaScript를 통해 주기적으로 쿠키 확인 (설정 가능한 간격)
  - 특정 도메인과 쿠키 키를 감지하면 자동으로 값 추출
  - 웹뷰를 닫고 메인 앱으로 쿠키 정보 전달

- **React 프론트엔드 (`src/pages/Auth.tsx`)**:
  - 컴포넌트 마운트 시 자동으로 인증 프로세스 시작
  - Tauri의 `invoke` API를 통해 Rust 백엔드 호출
  - 인증 성공 시 Zustand 스토어에 쿠키 정보 저장

### 3. 주기적인 Token Refresh ✅
- **Rust 백엔드 (`src-tauri/src/lib.rs`)**:
  - `refresh_token` 커맨드: HTTP POST 요청으로 토큰 갱신
  - `Authorization: Bearer {token}` 헤더 사용
  - 응답에서 `token` 또는 `access_token` 필드 자동 파싱

- **React 훅 (`src/hooks/useTokenRefresh.ts`)**:
  - 설정된 간격으로 자동으로 토큰 갱신
  - 갱신 실패 시 자동 로그아웃
  - 401 에러 발생 시 인증 페이지로 리디렉션

## 파일 구조

```
src/
├── config/
│   └── auth.ts              # 인증 설정 (URL, 도메인, 쿠키 키 등)
├── stores/
│   └── authStore.ts         # Zustand 상태 관리 (인증 정보 저장)
├── hooks/
│   └── useTokenRefresh.ts   # 토큰 자동 갱신 훅
├── pages/
│   ├── Auth.tsx            # 인증 페이지 (웹뷰 열기)
│   └── Home.tsx            # 메인 페이지 (인증 후)
├── App.tsx                 # 라우팅 및 자동 리디렉션
├── main.tsx               # React 앱 진입점
└── index.css              # 기본 스타일

src-tauri/src/
├── lib.rs                 # Tauri 백엔드 (웹뷰, 쿠키 감지, 토큰 갱신)
└── main.rs                # Rust 진입점

src-tauri/
└── Cargo.toml             # Rust 의존성 (rustls-tls 사용)
```

## 작동 흐름

1. **앱 시작** → `/auth` 페이지로 자동 이동
2. **Auth 페이지** → `open_auth_webview` 호출
3. **Rust 백엔드** → 새 웹뷰 창 열기
4. **JavaScript 모니터링** → 500ms마다 쿠키 확인
5. **쿠키 감지** → Tauri 이벤트 발생 (`cookie-found`)
6. **웹뷰 닫기** → 쿠키 정보를 메인 앱으로 전달
7. **Zustand 스토어** → 인증 정보 저장 (LocalStorage에 영구 저장)
8. **홈 페이지로 이동** → 인증 완료
9. **백그라운드** → 5분마다 자동으로 토큰 갱신

## 설정 방법

`src/config/auth.ts` 파일을 수정하세요:

```typescript
export const AUTH_CONFIG = {
  authUrl: 'https://your-auth-url.com/login',
  targetDomain: 'your-domain.com',
  targetCookieKey: 'auth_token',
  checkIntervalMs: 500,
  refreshUrl: 'https://your-api.com/refresh',
  refreshIntervalMs: 5 * 60 * 1000,
};
```

## 실행 방법

```bash
# 개발 모드
pnpm tauri dev

# 프로덕션 빌드
pnpm tauri build
```

## 주요 기술

- **Tauri 2.0**: 데스크톱 앱 프레임워크
- **React 19**: UI 프레임워크
- **Zustand**: 상태 관리 (persist 미들웨어로 영구 저장)
- **React Router 7**: 라우팅 및 리디렉션
- **Rust + Tokio**: 비동기 백엔드
- **reqwest (rustls-tls)**: HTTP 클라이언트
- **JavaScript Injection**: 웹뷰에서 쿠키 감지

## 보안 및 최적화

- ✅ HTTPS 전용 (rustls-tls 사용)
- ✅ 타임아웃 설정 (5분)
- ✅ 자동 로그아웃 (토큰 만료 시)
- ✅ LocalStorage 영구 저장
- ✅ 상세한 로깅 (tracing)
- ✅ 에러 핸들링 및 재시도 로직

모든 요구사항이 완벽하게 구현되었습니다! 🎉

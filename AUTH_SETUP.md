# Authentication System Setup Guide

이 프로젝트는 Tauri 웹뷰를 사용한 인증 시스템을 구현합니다.

## 작동 방식

1. **초기 진입**: 앱 시작 시 자동으로 인증 페이지(`/auth`)로 이동
2. **인증 웹뷰 열기**: 설정된 URL로 새 웹뷰 창을 열어 인증 진행
3. **쿠키 모니터링**: 웹뷰에서 특정 도메인과 쿠키 키를 주기적으로 확인
4. **인증 완료**: 쿠키가 감지되면 웹뷰를 닫고 메인 앱으로 쿠키 값 전달
5. **토큰 리프레시**: 설정된 간격으로 자동으로 토큰 갱신

## 설정 방법

### 1. 인증 설정 파일 수정

`src/config/auth.ts` 파일을 열어 인증 제공자에 맞게 설정을 변경하세요:

```typescript
export const AUTH_CONFIG = {
  // 인증 웹뷰에서 열 URL
  authUrl: 'https://your-auth-url.com/login',

  // 쿠키를 모니터링할 대상 도메인
  targetDomain: 'your-domain.com',

  // 찾을 쿠키 키 이름 (예: 'auth_token', 'session_id', 'access_token')
  targetCookieKey: 'auth_token',

  // 쿠키 확인 간격 (밀리초)
  checkIntervalMs: 500,

  // 토큰 리프레시 API 엔드포인트
  refreshUrl: 'https://your-api.com/refresh',

  // 토큰 리프레시 간격 (밀리초) - 기본: 5분
  refreshIntervalMs: 5 * 60 * 1000,
};
```

### 2. Rust 백엔드 (이미 구현됨)

`src-tauri/src/lib.rs`에 다음 기능이 구현되어 있습니다:

- `open_auth_webview`: 인증 웹뷰를 열고 쿠키를 모니터링
- `refresh_token`: 주기적으로 토큰을 갱신

### 3. React 프론트엔드 구조

```
src/
├── config/
│   └── auth.ts           # 인증 설정
├── stores/
│   └── authStore.ts      # Zustand 인증 상태 관리
├── hooks/
│   └── useTokenRefresh.ts # 토큰 리프레시 훅
├── pages/
│   ├── Auth.tsx          # 인증 페이지
│   └── Home.tsx          # 메인 페이지 (인증 후)
└── App.tsx               # 라우팅 및 리디렉션
```

## 사용 예시

### GitHub OAuth

```typescript
export const AUTH_CONFIG = {
  authUrl: 'https://github.com/login/oauth/authorize?client_id=YOUR_CLIENT_ID',
  targetDomain: 'github.com',
  targetCookieKey: 'user_session',
  checkIntervalMs: 500,
  refreshUrl: 'https://your-backend.com/api/refresh',
  refreshIntervalMs: 5 * 60 * 1000,
};
```

### 커스텀 OAuth 제공자

```typescript
export const AUTH_CONFIG = {
  authUrl: 'https://auth.example.com/oauth/authorize',
  targetDomain: 'example.com',
  targetCookieKey: 'access_token',
  checkIntervalMs: 1000,
  refreshUrl: 'https://api.example.com/auth/refresh',
  refreshIntervalMs: 10 * 60 * 1000, // 10분
};
```

## 토큰 리프레시 API 형식

Rust 백엔드는 다음과 같은 형식으로 리프레시 API를 호출합니다:

**요청:**
```
POST {refreshUrl}
Authorization: Bearer {current_token}
```

**응답:**
```json
{
  "token": "new_access_token"
}
```
또는
```json
{
  "access_token": "new_access_token"
}
```

응답에서 `token` 또는 `access_token` 필드를 찾습니다. 다른 필드 이름을 사용하는 경우 `src-tauri/src/lib.rs`의 `refresh_token` 함수를 수정하세요.

## 개발 및 실행

```bash
# 개발 모드 실행
pnpm tauri dev

# 프로덕션 빌드
pnpm tauri build
```

## 주요 기능

- ✅ 자동 인증 페이지 리디렉션
- ✅ 웹뷰를 통한 OAuth/인증 플로우
- ✅ 쿠키 자동 감지 및 추출
- ✅ Zustand를 사용한 상태 관리
- ✅ LocalStorage에 인증 정보 영구 저장
- ✅ 주기적인 토큰 자동 갱신
- ✅ 토큰 만료 시 자동 로그아웃
- ✅ Protected 라우팅

## 문제 해결

### 쿠키가 감지되지 않는 경우

1. `targetDomain`이 정확한지 확인
2. `targetCookieKey`가 실제 쿠키 이름과 일치하는지 확인
3. 브라우저 개발자 도구에서 쿠키를 확인하여 정확한 이름 파악
4. `checkIntervalMs`를 늘려서 시간을 더 주기

### 토큰 리프레시가 실패하는 경우

1. `refreshUrl`이 올바른지 확인
2. API가 `Authorization: Bearer {token}` 헤더를 수용하는지 확인
3. 응답 형식이 `{token: "..."}` 또는 `{access_token: "..."}` 인지 확인
4. Rust 로그를 확인하여 에러 메시지 확인

## 보안 고려사항

- 토큰은 LocalStorage에 저장됩니다 (Zustand persist)
- 민감한 정보가 로그에 노출되지 않도록 주의
- HTTPS를 사용하는 인증 제공자만 사용하세요
- 토큰 리프레시 간격을 적절히 설정하세요

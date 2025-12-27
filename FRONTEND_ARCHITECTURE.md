# Frontend 기반 인증 아키텍처

## 변경 사항

Rust 백엔드에서 처리하던 인증 웹뷰 로직을 **Frontend로 완전히 이동**했습니다.

## 새로운 아키텍처

### 🎯 Frontend (React)가 담당
- 인증 웹뷰 생성 및 관리
- JavaScript 주입으로 쿠키 감지
- 이벤트 리스닝 및 처리
- 웹뷰 생명주기 관리

### 🦀 Rust 백엔드가 담당
- 토큰 리프레시 (`refresh_token` 커맨드만)
- 로깅

## 주요 파일

### `src/pages/Auth.tsx` (핵심)
```typescript
// Tauri WebviewWindow API 사용
import { WebviewWindow } from '@tauri-apps/api/webviewWindow';
import { listen } from '@tauri-apps/api/event';

// 인증 웹뷰 생성
const authWindow = new WebviewWindow('auth', {
  url: AUTH_CONFIG.authUrl,
  title: 'Authentication',
  width: 800,
  height: 600,
  devtools: true,  // DevTools 활성화
});

// 쿠키 발견 이벤트 리스닝
await listen<CookieInfo>('cookie-found', (event) => {
  setAuth(event.payload);  // Zustand store에 저장
  authWindow.close();      // 웹뷰 닫기
  navigate('/home');       // 메인 페이지로 이동
});

// JavaScript 주입
await authWindow.eval(helperScript);
```

### `src-tauri/src/lib.rs` (단순화됨)
```rust
// 이제 refresh_token 커맨드만 제공
#[tauri::command]
async fn refresh_token(
    refresh_url: String,
    current_token: String,
) -> Result<String, String> {
    // ... 토큰 리프레시 로직
}
```

## 작동 흐름

```
1. Auth.tsx 컴포넌트 마운트
   ↓
2. WebviewWindow 생성 (AUTH_CONFIG.authUrl 열기)
   ↓
3. JavaScript 주입 (2초 후)
   ├─ 자동 쿠키 감지 (1초마다)
   └─ 수동 완료 버튼 추가
   ↓
4. 사용자 로그인 완료
   ↓
5. 쿠키 감지 또는 버튼 클릭
   ↓
6. 'cookie-found' 이벤트 발생
   ↓
7. 메인 윈도우에서 이벤트 수신
   ↓
8. 인증 웹뷰 닫기
   ↓
9. Zustand에 저장 (localStorage에 persist)
   ↓
10. /home으로 리디렉션
```

## 주요 기능

### 자동 쿠키 감지
```javascript
// 1초마다 자동으로 실행
setInterval(() => {
  const cookies = document.cookie.split(';');
  for (let cookie of cookies) {
    const [key, value] = cookie.split('=');
    if (key === targetCookieKey) {
      window.__TAURI__.event.emit('cookie-found', {
        domain: window.location.hostname,
        key, value
      });
    }
  }
}, 1000);
```

### 수동 완료 버튼
```javascript
// 우측 상단에 녹색 버튼 추가
btn.onclick = async function() {
  const cookies = document.cookie.split(';');
  // ... 쿠키 추출 로직
  await window.__TAURI__.event.emit('cookie-found', cookieData);
};
```

### 웹뷰 자동 닫기
```typescript
await listen<CookieInfo>('cookie-found', (event) => {
  setAuth(event.payload);
  authWindow.close();  // 자동으로 닫힘!
  navigate('/home');
});
```

## 장점

### 1. **간단한 구조**
- Rust의 복잡한 async/await, Arc, Mutex 제거
- 모든 로직이 TypeScript로 통일

### 2. **디버깅 용이**
- DevTools 사용 가능 (F12)
- Console 로그 확인 가능
- 네트워크 요청 모니터링 가능

### 3. **유연성**
- 쉽게 커스터마이징 가능
- JavaScript로 자유롭게 DOM 조작
- 이벤트 처리가 직관적

### 4. **유지보수성**
- Frontend 개발자가 쉽게 이해
- Rust 컴파일 필요 없음 (대부분의 변경 사항)
- 테스트하기 쉬움

## 설정

`src/config/auth.ts`에서 모든 설정 관리:
```typescript
export const AUTH_CONFIG = {
  authUrl: 'https://www.google.com',
  targetDomain: '.google.com',
  targetCookieKey: 'NID',
  checkIntervalMs: 1000,
  refreshUrl: 'https://your-api.com/refresh',
  refreshIntervalMs: 20 * 60 * 1000,
};
```

## 실행

```bash
pnpm tauri dev
```

## 트러블슈팅

### 쿠키가 감지되지 않음
1. DevTools (F12) 열기
2. Console에서 `[Auth]` 로그 확인
3. Application → Cookies에서 실제 쿠키 확인
4. HttpOnly 쿠키는 JavaScript로 접근 불가 → 수동 버튼 사용

### 웹뷰가 닫히지 않음
- 'cookie-found' 이벤트가 발생했는지 확인
- 메인 윈도우의 Console에서 "Cookie found event received" 로그 확인

### 버튼이 보이지 않음
- JavaScript 주입이 성공했는지 확인 (2초 대기 후 실행)
- DevTools Console에서 "[Auth Helper] Initializing..." 로그 확인

## API 참고

- [Tauri WebviewWindow](https://v2.tauri.app/ko/reference/javascript/api/namespacewebviewwindow/)
- [Tauri Event API](https://v2.tauri.app/reference/javascript/api/namespaceevent/)

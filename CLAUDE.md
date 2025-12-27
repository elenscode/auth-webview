# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Tauri v2 desktop application with a React 19 frontend. The project is named "auth-webview-hook" and appears to be designed for handling authentication flows using webview hooks.

## Technology Stack

### Frontend
- React 19 with TypeScript
- React Router v7 for navigation
- Zustand for state management
- Vite as build tool and dev server
- pnpm as package manager

### Backend (Tauri/Rust)
- Tauri v2 framework
- Rust 2021 edition
- tauri-plugin-opener for opening URLs in external browser
- tracing/tracing-subscriber for logging
- Additional dependencies: serde, tokio, url, time, cookie

## Development Commands

### Frontend Development
```bash
pnpm dev              # Start Vite dev server (port 1420)
pnpm build            # Build frontend (TypeScript check + Vite build)
pnpm preview          # Preview production build
```

### Tauri Development
```bash
pnpm tauri dev        # Run Tauri app in development mode (auto-runs pnpm dev)
pnpm tauri build      # Build production app (auto-runs pnpm build)
pnpm tauri            # Access Tauri CLI commands
```

### Rust Development
```bash
cd src-tauri
cargo build           # Build Rust backend
cargo check           # Check Rust code without building
cargo clippy          # Run Rust linter
cargo fmt             # Format Rust code
```

## Architecture

### Frontend Structure
```
src/
├── main.tsx          # React app entry point
├── App.tsx           # Root component with BrowserRouter setup
├── components/       # React components (currently empty)
├── pages/            # Page components for routing (currently empty)
├── stores/           # Zustand stores (currently empty)
└── assets/           # Static assets
```

### Backend Structure
```
src-tauri/
├── src/
│   ├── main.rs       # Entry point, calls run() from lib
│   └── lib.rs        # Main Tauri application setup with logging
├── capabilities/     # Tauri security capabilities
│   └── default.json  # Main window permissions
├── tauri.conf.json   # Tauri configuration
└── Cargo.toml        # Rust dependencies
```

### Key Architectural Details

**Tauri Configuration (src-tauri/tauri.conf.json)**:
- App identifier: `com.elenscode.auth-webview-hook`
- Default window: 800x600px
- Security model uses capabilities defined in `capabilities/default.json`

**Capabilities (src-tauri/capabilities/default.json)**:
- Grants core permissions, event handling, and opener plugin access
- Allows creating webview windows (`core:webview:allow-create-webview-window`)
- This is critical for the auth webview hook functionality

**Rust Backend (src-tauri/src/lib.rs)**:
- Initializes tracing logger with debug level by default
- Can be configured via `RUST_LOG` environment variable
- Currently no Tauri commands defined (empty `invoke_handler`)
- Uses `tauri-plugin-opener` for opening external URLs

**Vite Configuration**:
- Dev server runs on port 1420 (strict port requirement)
- HMR on port 1421 when using custom host
- Ignores `src-tauri` directory for watch mode
- Clears screen disabled to show Rust errors

**TypeScript Configuration**:
- Strict mode enabled with additional linting rules
- No unused locals or parameters allowed
- Uses React JSX transform

## Authentication Flow Architecture

This application uses a **frontend-driven authentication flow** leveraging Tauri's WebviewWindow API:

### Frontend manages auth webview
- `Auth.tsx` creates and controls the auth webview window
- Uses `@tauri-apps/api/webviewWindow` for window management
- Uses `@tauri-apps/api/event` for cross-window communication
- JavaScript injection for cookie detection and UI helpers

### Flow:
1. **Main window** (Auth.tsx) creates auth webview window
2. **Auth webview** opens the authentication URL
3. **JavaScript helper** injected into auth webview:
   - Auto-detects target cookie every 1 second
   - Adds manual "Complete Authentication" button
   - Emits 'cookie-found' event when successful
4. **Main window** listens for 'cookie-found' event
5. **Main window** closes auth webview and saves credentials
6. **Zustand store** persists auth state to localStorage

### Benefits of Frontend Approach:
- ✅ Simpler architecture (no complex Rust async handling)
- ✅ Direct access to Tauri WebviewWindow APIs
- ✅ Easier debugging with browser DevTools
- ✅ More flexible event handling
- ✅ Better separation of concerns

## Adding Tauri Commands

The Rust backend only handles token refresh. To add new commands:

1. Define command in `src-tauri/src/lib.rs`:
```rust
#[tauri::command]
async fn my_command(arg: String) -> Result<String, String> {
    // implementation
}
```

2. Register in `invoke_handler`:
```rust
.invoke_handler(tauri::generate_handler![refresh_token, my_command])
```

3. Call from frontend:
```typescript
import { invoke } from '@tauri-apps/api/core';
const result = await invoke('my_command', { arg: 'value' });
```

## Security Considerations

- The app uses Tauri v2's capability-based security model
- All permissions must be explicitly granted in `capabilities/default.json`
- The app has permission to create webview windows, which is likely used for OAuth/auth flows
- Review capability permissions carefully when adding new Tauri plugins or features

## Dependencies of Note

- **cookie**: Suggests cookie parsing/handling functionality
- **url**: URL parsing and manipulation
- **time**: Time/date handling with formatting and parsing
- **tokio**: Async runtime (time features enabled)
- **opener plugin**: Opening URLs in system browser (useful for OAuth redirects)

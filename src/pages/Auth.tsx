import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useAuthStore } from "../stores/authStore";
import { WebviewWindow } from "@tauri-apps/api/webviewWindow";

const AUTH_URL = "https://jsonplaceholder.typicode.com/";
const COOKIE_SCOPE_URL = "https://typicode.com"; // 쿠키가 저장되는 도메인
const COOKIE_NAME = "_ga";                  // 실제 쿠키 이름
const TIMEOUT_MS = 30_000;

export default function Auth() {
  const navigate = useNavigate();
  const started = useRef(false);
  const { setAuth } = useAuthStore();

  const [msg, setMsg] = useState("인증 확인 중…");

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    let unlistenReady: null | (() => void) = null;
    let unlistenErr: null | (() => void) = null;

    const run = async () => {
      unlistenReady = await listen<{ authorization: string }>("auth:ready", (e) => {
        setAuth({
          domain: COOKIE_SCOPE_URL,
          key: COOKIE_NAME,
          value: e.payload.authorization,
        });
        navigate("/home", { replace: true });
      });

      unlistenErr = await listen<{ reason: string }>("auth:error", (e) => {
        setMsg(e.payload.reason === "timeout" ? "로그인 시간이 초과됐어요. 재시도 해주세요." : "로그인 실패");
      });

      const label = `auth-${Date.now()}`;
      const win = new WebviewWindow(label, {
        url: AUTH_URL,
        title: "Login",
        width: 1100,
        height: 800,
        resizable: true,
      });

      console.log(win.label);

      win.once("tauri://created", async () => {
        await invoke("watch_cookie_and_finish_login", {
          webviewLabel: label,
          cookieScopeUrl: COOKIE_SCOPE_URL,
          cookieName: COOKIE_NAME,
          timeoutMs: TIMEOUT_MS,
        }).catch(() => setMsg("워처 시작 실패"));
      });

      win.once("tauri://error", () => setMsg("로그인 창 열기 실패"));
    };

    run();

    return () => {
      unlistenReady?.();
      unlistenErr?.();
    };
  }, [navigate]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        padding: '20px',
      }}
    >
      <h1>Authentication</h1>
      <p>{msg}</p>
      <div style={{ marginTop: '20px' }}>
        <p>Opening authentication window...</p>
        <p style={{ fontSize: '14px', color: '#666' }}>
          Please complete the authentication process in the popup window.
        </p>
      </div>

    </div>
  );
}

use serde::Serialize;
use std::time::Duration;
use tauri::{AppHandle, Emitter, Manager};
use tokio::time::{sleep, Instant};
use tracing_subscriber::{fmt, EnvFilter};
use url::Url;

#[derive(Serialize, Clone)]
struct AuthStatePayload {
    authorization: String,
    expires_at_ms: Option<i64>, // 쿠키에 expires가 없으면 None (세션쿠키 등)
}

#[derive(Serialize, Clone)]
struct AuthErrorPayload {
    reason: String, // "timeout" | "no_cookie" | "expired" ...
}

fn cookie_expires_ms(cookie: &tauri::webview::Cookie) -> Option<i64> {
    // tauri의 Cookie expires 타입은 플랫폼별 구현/버전에 따라 다를 수 있어 Option만 안전하게 씁니다.
    // 최신 tauri에서는 cookie.expires()로 가져올 수 있고, time 타입으로 변환 가능할 때가 많아요.
    // 컴파일이 안 뜨면 여기만 조정해주면 됩니다.
    cookie
        .expires()
        .and_then(|exp| exp.datetime())
        .map(|dt| dt.unix_timestamp() * 1000)
}

#[tauri::command]
async fn watch_cookie_and_finish_login(
    app: AppHandle,
    webview_label: String,
    cookie_scope_url: String,
    cookie_name: String,
    timeout_ms: Option<u64>,
) -> Result<(), String> {
    tracing::info!("Watcher start Spawned {}", cookie_scope_url);

    let target_url = Url::parse(&cookie_scope_url).map_err(|e| format!("invalid url: {e}"))?;

    let webview = app
        .get_webview_window(&webview_label)
        .ok_or_else(|| format!("webview window not found: {webview_label}"))?;

    let timeout = Duration::from_millis(timeout_ms.unwrap_or(30_000));
    let interval = Duration::from_millis(800);

    tracing::info!("Watcher Setup");

    tauri::async_runtime::spawn(async move {
        let start = Instant::now();

        loop {
            if start.elapsed() >= timeout {
                let _ = app.emit_to(
                    "main",
                    "auth:error",
                    AuthErrorPayload {
                        reason: "timeout".into(),
                    },
                );
                let _ = webview.close();
                break;
            }

            let cookies = match webview.cookies_for_url(target_url.clone()) {
                Ok(c) => c,
                Err(_) => {
                    sleep(interval).await;
                    continue;
                }
            };

            if let Some(found) = cookies.iter().find(|c| c.name() == cookie_name) {
                let expires_at_ms = cookie_expires_ms(found);

                // ✅ 만료된 쿠키면 무시하고 계속 감시(또는 실패 처리)
                if let Some(exp) = expires_at_ms {
                    let now_ms = (time::OffsetDateTime::now_utc().unix_timestamp() * 1000) as i64;
                    if now_ms >= exp {
                        sleep(interval).await;
                        continue;
                    }
                }

                // 1) main으로 전달
                let _ = app.emit_to(
                    "main",
                    "auth:ready",
                    AuthStatePayload {
                        authorization: found.value().to_string(),
                        expires_at_ms,
                    },
                );

                // 2) auth webview 닫기
                let _ = webview.close();

                break;
            }

            sleep(interval).await;
        }
    });

    Ok(())
}

fn init_logger() {
    let filter = EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("debug"));

    fmt()
        .with_env_filter(filter)
        .with_target(false)
        .with_thread_ids(true)
        .with_file(true)
        .with_line_number(true)
        .init();
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    init_logger();

    tracing::info!("🚀 Tauri backend starting!");
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![watch_cookie_and_finish_login])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

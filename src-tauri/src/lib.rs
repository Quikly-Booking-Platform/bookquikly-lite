use std::io::{Read, Write};
use std::net::TcpStream;
use std::path::PathBuf;
use std::sync::Mutex;
use std::time::{Duration, Instant};
use tauri::{AppHandle, Manager, RunEvent, WebviewUrl, WebviewWindowBuilder};
use tauri_plugin_shell::process::CommandChild;
use tauri_plugin_shell::ShellExt;

struct ServerProcess(Mutex<Option<CommandChild>>);

fn health_ok(port: u16) -> bool {
    let Ok(mut stream) = TcpStream::connect(("127.0.0.1", port)) else {
        return false;
    };
    let _ = stream.set_read_timeout(Some(Duration::from_millis(400)));
    let request = format!("GET /health HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n");
    if stream.write_all(request.as_bytes()).is_err() {
        return false;
    }
    let mut body = String::new();
    let _ = stream.read_to_string(&mut body);
    body.contains("200") && body.contains("ok")
}

fn wait_for_health(port: u16) -> bool {
    let start = Instant::now();
    while start.elapsed() < Duration::from_secs(30) {
        if health_ok(port) {
            return true;
        }
        std::thread::sleep(Duration::from_millis(250));
    }
    false
}

fn stop_server(app: &AppHandle) {
    if let Some(state) = app.try_state::<ServerProcess>() {
        if let Ok(mut guard) = state.0.lock() {
            if let Some(child) = guard.take() {
                let _ = child.kill();
            }
        }
    }
}

fn resource_dir(app: &tauri::App) -> PathBuf {
    if let Ok(dir) = app.path().resource_dir() {
        return dir;
    }
    let exe = std::env::current_exe().unwrap_or_else(|_| PathBuf::from("."));
    exe.parent()
        .and_then(|dir| dir.parent())
        .map(|contents| contents.join("Resources"))
        .unwrap_or_else(|| PathBuf::from("."))
}

fn data_dir(app: &tauri::App) -> PathBuf {
    if let Ok(dir) = app.path().app_data_dir() {
        return dir;
    }
    let home = std::env::var("HOME").unwrap_or_else(|_| ".".into());
    if cfg!(target_os = "windows") {
        let appdata = std::env::var("APPDATA").unwrap_or(home);
        return PathBuf::from(appdata).join("Quikly Standalone");
    }
    PathBuf::from(home)
        .join("Library")
        .join("Application Support")
        .join("Quikly Standalone")
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .manage(ServerProcess(Mutex::new(None)))
        .setup(|app| {
            let port: u16 = 3344;
            if cfg!(debug_assertions) {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.eval("window.location.replace('http://127.0.0.1:3344')");
                }
                return Ok(());
            }

            let data_dir = data_dir(app);
            std::fs::create_dir_all(&data_dir)?;
            let resource_dir = resource_dir(app);
            let app_dir = resource_dir.join("resources").join("app");
            let launcher = app_dir.join("launcher.mjs");

            let sidecar = app
                .shell()
                .sidecar("quikly-node")
                .map_err(|e| e.to_string())?
                .args([launcher.to_string_lossy().to_string()])
                .current_dir(&app_dir)
                .env("NODE_ENV", "production")
                .env("HOST", "127.0.0.1")
                .env("PORT", port.to_string())
                .env("QUIKLY_DATA_DIR", data_dir.to_string_lossy().to_string());

            let (_rx, child) = sidecar.spawn().map_err(|e| e.to_string())?;
            *app.state::<ServerProcess>().0.lock().unwrap() = Some(child);

            if !wait_for_health(port) {
                return Err("Quikly Lite did not start.".into());
            }

            if let Some(window) = app.get_webview_window("main") {
                let _ = window.eval(&format!("window.location.replace('http://127.0.0.1:{port}')"));
            } else {
                WebviewWindowBuilder::new(
                    app,
                    "main",
                    WebviewUrl::External(format!("http://127.0.0.1:{port}").parse().unwrap()),
                )
                .title("Quikly Lite")
                .inner_size(1280.0, 840.0)
                .build()?;
            }
            Ok(())
        })
        .on_window_event(|window, event| {
            if matches!(
                event,
                tauri::WindowEvent::Destroyed | tauri::WindowEvent::CloseRequested { .. }
            ) {
                stop_server(window.app_handle());
            }
        })
        .build(tauri::generate_context!())
        .expect("error while running Quikly Lite")
        .run(|app, event| {
            if matches!(event, RunEvent::Exit | RunEvent::ExitRequested { .. }) {
                stop_server(app);
            }
        });
}

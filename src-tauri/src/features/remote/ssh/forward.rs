//! Desktop-only, transient SSH forwarding. No agent, shell commands or saved credentials.
use crate::{shell_resolver::silent_command, ssh_transport::SshTransportSpec};
use serde::Serialize;
use std::collections::BTreeMap;
use std::process::{Child, Stdio};
use std::sync::Mutex;
use tauri::State;

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ForwardInfo {
    id: String,
    host_id: String,
    local: u16,
    remote: u16,
    exited: bool,
}

struct Forward {
    info: ForwardInfo,
    child: Child,
    #[cfg(target_os = "windows")]
    _job: crate::process_job::ChildJob,
}

impl Forward {
    // Windows 退出或崩溃时由 Job 同步收回跳板与代理子进程。
    fn attach(info: ForwardInfo, child: Child) -> Result<Self, String> {
        #[cfg(target_os = "windows")]
        let job = match crate::process_job::ChildJob::assign(&child, "SSH forward") {
            Ok(job) => job,
            Err(_) => {
                let mut child = child;
                let _ = child.kill();
                let _ = child.wait();
                return Err("ssh_forward_spawn".into());
            }
        };
        Ok(Self {
            info, child,
            #[cfg(target_os = "windows")]
            _job: job,
        })
    }

    // 只终止自己持有的进程，不通过端口或 PID 查杀。
    fn stop(&mut self) -> std::io::Result<()> {
        if self.child.try_wait()?.is_none() {
            self.child.kill()?;
            self.child.wait()?;
        }
        Ok(())
    }
}

impl Drop for Forward {
    fn drop(&mut self) {
        let _ = self.stop();
    }
}

#[derive(Default)]
struct Registry {
    closing: bool,
    entries: BTreeMap<u16, Forward>,
}

impl Registry {
    fn stop(&mut self, id: &str) -> Result<(), String> {
        // 过期窗口的停止请求不可关闭复用该端口的新连接。
        if let Some(item) = self.entries.values_mut().find(|item| item.info.id == id) {
            item.stop().map_err(|_| "ssh_forward_stop")?;
            let local = item.info.local;
            self.entries.remove(&local);
        }
        Ok(())
    }

    // 保留退出记录供 UI 显示启动失败/断线，不泄露 OpenSSH 的诊断或密钥路径。
    fn refresh(&mut self) {
        for item in self.entries.values_mut() {
            if let Ok(Some(_)) = item.child.try_wait() {
                item.info.exited = true;
            }
        }
    }
}

#[derive(Default)]
pub struct ForwardManager(Mutex<Registry>);

impl ForwardManager {
    pub fn shutdown(&self) {
        let mut registry = self.0.lock().unwrap_or_else(|err| err.into_inner());
        registry.closing = true;
        registry.entries.clear();
    }
}

#[tauri::command]
pub async fn ssh_forward_start(
    state: State<'_, ForwardManager>,
    host_id: String,
    spec: SshTransportSpec,
    local: u16,
    remote: u16,
) -> Result<ForwardInfo, String> {
    let mut registry = state.0.lock().map_err(|_| "ssh_forward_busy")?;
    registry.refresh();
    if registry.closing || host_id.trim().is_empty() {
        return Err("ssh_forward_invalid".into());
    }
    if registry.entries.get(&local).is_some_and(|f| !f.info.exited) {
        return Err("ssh_forward_busy".into());
    }
    if registry.entries.len() >= 32 && !registry.entries.contains_key(&local) {
        return Err("ssh_forward_limit".into());
    }
    let launch = spec.build_forward_launch(local, remote)?;
    let child = silent_command(&launch.executable)
        .args(launch.args)
        .envs(launch.env)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|_| "ssh_forward_spawn")?;
    let info = ForwardInfo {
        id: uuid::Uuid::new_v4().to_string(),
        host_id,
        local,
        remote,
        exited: false,
    };
    registry.entries.insert(local, Forward::attach(info.clone(), child)?);
    Ok(info)
}

#[tauri::command]
pub async fn ssh_forward_list(state: State<'_, ForwardManager>) -> Result<Vec<ForwardInfo>, String> {
    let mut registry = state.0.lock().map_err(|_| "ssh_forward_busy")?;
    registry.refresh();
    Ok(registry.entries.values().map(|item| item.info.clone()).collect())
}

#[tauri::command]
pub async fn ssh_forward_stop(state: State<'_, ForwardManager>, id: String) -> Result<(), String> {
    let mut registry = state.0.lock().map_err(|_| "ssh_forward_busy")?;
    registry.stop(&id)
}

#[cfg(test)]
mod tests {
    use super::*;

    // 只启动本测试二进制作为临时子进程，不使用 SSH 配置、网络或真实凭据。
    #[test]
    fn stale_stop_does_not_remove_a_reused_port() {
        let child = silent_command(std::env::current_exe().unwrap().to_str().unwrap())
            .args(["--list", "ssh_forward::tests"])
            .stdout(Stdio::null())
            .spawn().unwrap();
        let info = ForwardInfo {
            id: "current".into(), host_id: "host".into(), local: 18080, remote: 8080, exited: false,
        };
        let mut registry = Registry::default();
        registry.entries.insert(info.local, Forward::attach(info, child).unwrap());
        registry.stop("previous").unwrap();
        assert_eq!(registry.entries[&18080].info.id, "current");
        registry.stop("current").unwrap();
        registry.stop("current").unwrap();
        assert!(registry.entries.is_empty());
    }
}

# #302 修复记录 · 1.5.5

## 根因与发现清单

Rust 收到命令后只入队，桌面 WebView 用 75 ms 定时器取队列。窗口最小化或转入托盘后，调度延迟会让本应分开的粘贴与回车在同一批紧邻写入；另有 16 ms 回显定时器。修复落在队列唤醒、桌面写入和回显调度，不调整 Tap 的发送等待。

- [x] `src-tauri/src/infrastructure/web/bridge_inbox.rs`：用同一把锁保护命令 FIFO 和操作序号，等待只返回就绪快照；队列容量不变，先到工作和重复等待均不丢命令。
- [x] `src-tauri/src/web_daemon.rs`：`handle_server_frame` 通知新增工作，`handle_request` 提供 `WaitBridgeWork`；本地协议 9 → 10，1–9 仅用于受限升级。等待上限 4 秒，小于控制连接读超时 5 秒。
- [x] `src-tauri/src/commands/web_device.rs`、`src-tauri/src/lib.rs`：进程内和独立设备路径一致，阻塞等待不持有运行时锁；注册就绪等待和原生输入间隔命令。
- [x] `src/shared/lib/webDevice.ts`、`webBridgePolling.ts`、`src/features/terminal/hooks/useWebDeviceBridge.ts`：已配对在线才等待，单次取队列完成后再等。保留 3 秒状态探测、操作事件和 5 秒操作兜底，控制权/几何另以 100 ms 同步。停止和过期等待结果不再取命令。
- [x] `src/shared/lib/webTerminalTiming.ts`：按挂载会话补足 50 ms 控制/粘贴写入边界，不保存正文；回显切后台时接管未触发的前台定时器，跟随发布队列，重启/卸载失效。
- [x] 排除：`apps/web-tap/src/Terminal.tsx` 正常消息已有 120 ms 发送间隔；`PtyHostSocket.write` 按传入数据提交。无需修改发送端、服务端、共享设备协议 v4、PTY daemon、认证、回放/背压规则或界面文案。
- [x] 更新 `.trellis/spec/backend/web-service-contracts.md`、`CHANGELOG.md` 和 `docs/功能清单.md`。未更改发布包版本。

GitNexus：初始工作区基线 `5287f3b4`，daemon 构造与收帧为 HIGH；变更分析命中 6 条经过请求分发器的路径，核对了状态、配对、配置等已有分支未被修改。全量检索索引构建告警，未解析的回调、IPC 和枚举引用另以文件级图和源码确认；未跟踪新文件另行检查。

## 合并 `1bcff778` 后复验

- `useWebDeviceBridge.ts` 采用按会话执行的原生等待，`webTerminalTiming.ts` 复用 `webTerminalInputSpacing.ts` 的边界判断及 50 ms 常量，不叠加原 JS 延时。`docs/功能清单.md` 保留两边的记录；上游 Tap 发送、历史过滤和 Codex 身份代码不变。
- 前端定向 70 项通过，覆盖 Tap 原生命令、输入分隔、冻结定时器、历史对话和回放。Rust 定向 114 项通过，覆盖设备桥接、回环连接、历史解析和实时转录。
- TypeScript 类型检查、Rust 桌面库及 Web daemon 编译检查、严格架构检查、`git diff --check` 均通过。未进行 Windows 10 实机配对复测。

## 验证

- 新增冻结计时器用例在旧轮询下失败，改后通过。`node --test src/shared/lib/webBridgePolling.test.mjs src/shared/lib/webDeviceStatus.test.mjs src/shared/lib/webTerminal*.test.mjs scripts/webInputAttention.test.mjs scripts/webTerminalImageBridge.test.mjs`：43 项通过。
- 额外模拟：冻结页面定时器，用真实 `attachWebTerminal`、`drainTerminalCommands`、`executeTerminalCommand` 与模拟 IPC / PTY 运行挂载、跨批粘贴、回车、二进制回显、ACK、释放，通过。
- 在 `src-tauri` 运行 `cargo test --locked --lib -- web_daemon:: commands::web_device:: web_device_outbox::`：46 项通过，含真实回环控制连接。首次并行运行中已有的握手中断测试超时，串行和最终并行复测均通过。`cargo check --locked --lib --bin cli-manager-web-daemon` 通过；本机编译器包装器遇到 R6016 后自动重试成功。
- `npx tsc --noEmit`、`npm run check:architecture -- --strict`、`git diff --check` 均通过。
- 未进行 Windows 10 真机配对复测。手动验收：同一 Claude Code 会话分别在前台、失焦、最小化、托盘连续发送多条消息，检查提交次数和顺序、响应与回显；再测恢复、切换会话和断线重连。

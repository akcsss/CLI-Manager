# V1.5.5 · #251、#264、#293 验证

## 分诊与发现

- #251：Pi 注册项不能代替 OMP 的独立目录、来源与恢复方式。新增 `omp` 注册、默认根、候选校验、目录索引、列表和恢复命令；复用 Pi 消息解析器，接纳首行标题。限制为默认配置、只读历史，不把子代理、附件或其他 profile 当成主会话，不注册 Pi Hook。
- #264：Pi 的输出特征判定与通用 TUI 背景重绘均可能改变 OMP 输出；已对明确的 OMP 启动上下文隔离这两条路径，非透明时不追加对比度增强。只能证明存在改写路径，不能断言用户的视觉差异由它导致；未覆盖手动在普通 shell 中输入 omp 的识别。
- #293：现有提交 `3ba3d707` 已处理 Kitty 协商后的换行与普通缓冲区 Ctrl+Home；本次没有修改键盘协议。未协商时仍是旧式输入，不能用单元测试代替 ConPTY 验收。
- GitNexus：`cliTools.ts`、`historySources.ts` 为 CRITICAL，共享注册表影响工具识别、历史设置和恢复；`commandMatches` 未解析，已补查描述符、粘贴与图标引用。历史发现和目录校验流程、终端兼容层改动分开验证。原仓库图落后，未跟踪文件不以图结果作保证。

## 自动检查

- 前端联合回归 28 个脚本、223 项通过。重点：`ompLauncher`、`terminalPiCompatibility`、`terminalTuiColorSync`、`historyResumeCommand`、`historyDeletion`、`multiAgentDiagnostics`、键盘协议/路由/镜像/快照、换行、IME 和滚动。同步修正旧测试对快照恢复包装和原有 Antigravity 恢复能力的过期预期。
- Rust 在 `src-tauri` 执行 `cargo test --locked -j 4 --lib -- commands::history:: history_sources:: ssh_transport:: ssh_forward::`：联合 310 通过、3 忽略。合成会话验证项目、标题头、会话 ID、消息、子代理排除和禁止删除。
- `cargo check --locked -j 4 --lib`、`npx tsc --noEmit`、Web/Tap 构建、严格架构检查通过。新增历史与 SSH 翻译键 24 对一致。

## 未完成的实机验收

本机未发现 omp。按原 #293 验收要求，在 Windows + ConPTY 下检查 Shift+Enter 不提交、Enter 正常提交、中文候选确认、Ctrl+Home 普通缓冲区滚顶及备用缓冲区行为；确认真实默认会话能读取、恢复。与 Windows Terminal 同版本、配置、主题、行列数、DPI 对照颜色、边框、间距，覆盖普通、全屏和背景图。切换设置 → 通用 → 界面语言，检查中英文及 24 小时制。未据此关闭 Issue。

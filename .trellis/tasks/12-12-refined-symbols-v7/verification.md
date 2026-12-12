# 验证记录 · 2026-12-12

- `master` 基线 `a9e183cb` 对本地 `origin/master` 为 0/0。GitNexus 索引落后两个提交，首页和设置入口改动前分别有 17、21 个直接引用文件，均为高风险。项目树的 4 个入口转用原样保留的独立图形，经典组件不变。
- `node --test`：homeIcons、settingsIcons、terminalSidePanelLayout、settingsDialog、settingsFocus、settingsPresentation、extensionsSettingsLayout、extensionsMcpSaving、nativeProviderCatalogSelection、defaultThemeSettings、workspaceBackgroundLayout、colorSchemes、terminalPreviewTheme 共 13 个测试文件、62 项通过。对照 V7 母版检查 95 个 SVG 符号的几何、明暗色板、项目树渐变、经典回退与品牌隔离。
- `npm run build`（含 TypeScript）通过，存在分包及混合导入警告。`npm run check:architecture -- --strict` 通过，0 超限、0 新违规。`git diff --check` 通过。
- GitNexus `detect_changes(scope: all)`：20 个已跟踪文件、21 个符号、未发现关联执行流程，评级 low。报告不含未跟踪的新文件；另以构建、SSR 和定向测试验证新模块。
- 使用组件静态渲染检查深浅背景下的 14、18、24 px 图形，见 `docs/design/home-icons-apple-v7-symbols.png`。未启动应用或服务，真实窗口切换、拖拽和中英文桌面视觉验收留待人工确认；未新增用户文案。

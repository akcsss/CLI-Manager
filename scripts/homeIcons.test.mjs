import assert from "node:assert/strict";
import { after, test } from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const directory = await mkdtemp(join(tmpdir(), "cli-home-icons-"));
after(() => rm(directory, { recursive: true, force: true }));
const output = join(directory, "render.mjs");
await build({
  stdin: {
    resolveDir: process.cwd(), loader: "tsx", contents: `
      import { createElement } from 'react';
      import { renderToStaticMarkup } from 'react-dom/server';
      import * as Home from './src/shared/ui/homeIcons';
      import * as Tree from './src/shared/ui/projectTreeIcons';
      import * as Toolbar from './src/shared/ui/terminalActionIcons';
      import { SETTINGS_NAV_ICONS, SETTINGS_STRUCTURE_GLYPHS } from './src/features/settings/components/SettingsIcons';
      import * as Classic from './src/shared/ui/icons';
      import * as Lucide from 'lucide-react';
      import { SidebarHeader } from './src/features/projects/components/SidebarHeader';
      import { NodeAppearanceIcon } from './src/features/projects/api/NodeAppearanceIcon';
      import { CliToolIcon } from './src/shared/ui/CliToolIcon';
      import { VendorIcon } from './src/shared/ui/VendorIcon';
      import { useSettingsStore } from './src/shared/preferences/settingsStore';
      const icons = { ...Home, ...Toolbar };
      const fallback = {
        Restore: Classic.Copy, NewTerminalIcon: Classic.Plus, TemplatesIcon: Lucide.Command,
        EnterFullscreenIcon: Classic.Maximize2, ExitFullscreenIcon: Classic.Minimize2,
        SessionHistoryIcon: Classic.ListClockIcon, BackgroundTasksIcon: Classic.Layers,
        StatsIcon: Classic.BarChart3, SystemResourcesIcon: Classic.Cpu, ReplayIcon: Classic.Activity,
        GitIcon: Classic.GitBranch, FilesIcon: Classic.Folder, ProvidersIcon: Classic.ArrowLeftRight,
      };
      export const names = Object.keys(icons);
      export function collection() {
        useSettingsStore.setState({ settingsIconStyle: 'refined' });
        return [icons, SETTINGS_NAV_ICONS, SETTINGS_STRUCTURE_GLYPHS].flatMap(group =>
          Object.values(group).map(Icon => renderToStaticMarkup(<Icon />)));
      }
      export function icon(name, style, props = {}, original = false) {
        useSettingsStore.setState({ settingsIconStyle: style });
        return renderToStaticMarkup(createElement(original ? fallback[name] ?? Classic[name] ?? Lucide[name] : icons[name], props));
      }
      export function node(style, props) {
        useSettingsStore.setState({ settingsIconStyle: style });
        return renderToStaticMarkup(createElement(NodeAppearanceIcon, { mark: '', fallback: 'folder', ...props }));
      }
      export function twice(name) {
        useSettingsStore.setState({ settingsIconStyle: 'refined' });
        const Icon = Tree[name];
        return renderToStaticMarkup(<><Icon /><Icon /></>);
      }
      export function brand(style) {
        useSettingsStore.setState({ settingsIconStyle: style });
        return renderToStaticMarkup(<><CliToolIcon icon="codex" /><VendorIcon vendor="openai" /></>);
      }
      export function header(style, collapsed, dockSide) {
        useSettingsStore.setState({ settingsIconStyle: style });
        return renderToStaticMarkup(<SidebarHeader
          collapsed={collapsed} dockSide={dockSide} density="compact"
          projectFilter="all" showProjectFilter totalProjectCount={1}
          openProjectCount={1} pinnedProjectCount={0}
          onToggleCollapse={() => {}} onProjectFilterChange={() => {}}
          onCreateGroup={() => {}} onCreateProject={() => {}}
        />);
      }
    `,
  },
  bundle: true, platform: "node", format: "esm", jsx: "automatic", outfile: output,
  banner: { js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);' },
  plugins: [{
    name: "i18n-fixture",
    setup(plugin) {
      // Server rendering must read the selected test snapshot, not Zustand's startup snapshot.
      plugin.onResolve({ filter: /preferences\/settingsStore$/ }, () => ({ path: "store", namespace: "store-fixture" }));
      plugin.onLoad({ filter: /.*/, namespace: "store-fixture" }, () => ({
        resolveDir: process.cwd(), loader: "js", contents: `
          import { useSyncExternalStore } from 'react';
          import { createStore } from 'zustand/vanilla';
          const store = createStore(() => ({ settingsIconStyle: 'refined' }));
          export const useSettingsStore = Object.assign(
            selector => useSyncExternalStore(store.subscribe,
              () => selector(store.getState()), () => selector(store.getState())), store);
        `,
      }));
      plugin.onResolve({ filter: /shared\/i18n\/index$/ }, () => ({ path: "i18n", namespace: "fixture" }));
      plugin.onLoad({ filter: /.*/, namespace: "fixture" }, () => ({
        contents: 'export const useI18n = () => ({ t: key => key });', loader: "js",
      }));
    },
  }],
});
const mod = await import(pathToFileURL(output).href);

test("classic mode exactly restores each original icon and SVG props", () => {
  for (const name of mod.names) {
    for (const props of [{}, { size: 16, strokeWidth: 1.5, className: "rotate-180", style: { color: "red" } }]) {
      assert.equal(mod.icon(name, "classic", props), mod.icon(name, "classic", props, true), name);
    }
  }
});

test("refined mode preserves dimensions, state color, transforms and accessible overrides", () => {
  for (const name of mod.names) {
    const html = mod.icon(name, "refined", {
      size: 18, strokeWidth: 1.5, className: "rotate-180", style: { color: "red" },
      "aria-hidden": false, "aria-label": "Action", role: "img",
    });
    assert.match(html, /width="18"/);
    assert.match(html, /stroke="currentColor"/);
    assert.match(html, /stroke-width="1.5"/);
    assert.match(html, /class="rotate-180"/);
    assert.match(html, /color:red/);
    assert.match(html, /aria-hidden="false"/);
    assert.match(html, /aria-label="Action"/);
    assert.notEqual(html, mod.icon(name, "classic", { size: 18 }), name);
  }
});

test("V7 symbols match the editable master without glass, gradients or external references", async () => {
  const master = await readFile(new URL("../docs/design/home-icons-apple-v7.html", import.meta.url), "utf8");
  const shared = new Map([...master.matchAll(/<g id="mark-(\w+)">([\s\S]*?)<\/g>/g)]
    .map(([, name, body]) => [name, body]));
  const normalize = svg => svg.replace(/<use href="#mark-(\w+)"\s*\/>/g, (_, key) => shared.get(key))
    .replace(/><\/(path|rect|circle|ellipse)>/g, "/>").replace(/\s+/g, "");
  const expected = new Map();
  for (const [, id, tone, body] of master.matchAll(
    /<symbol id="i-(\w+)" class="c-(\w+)"[^>]*>[\s\S]*?<g class="mark">([\s\S]*?)<\/g>\s*<\/symbol>/g,
  )) expected.set(id, { tone, body: normalize(body) });
  assert.equal(expected.size, 95);
  const seen = new Set();
  for (const html of mod.collection()) {
    const [, id] = html.match(/data-refined-symbol="(\w+)"/);
    const { tone, body } = expected.get(id);
    seen.add(id);
    assert.doesNotMatch(html, /<use|<defs|linearGradient|url\(|settings-nav-tile/, id);
    const [, paths] = html.match(/<g fill="currentColor" fill-rule="evenodd" stroke="none">(.*)<\/g>/);
    assert.equal(normalize(paths), body, id);
    if (html.includes("style=")) assert.ok(html.includes(`color:var(--symbol-${tone})`), id);
  }
  assert.deepEqual(seen, new Set(expected.keys()));
});

test("light and dark palettes match V7, with independent terminal theme scopes", async () => {
  const master = await readFile(new URL("../docs/design/home-icons-apple-v7.html", import.meta.url), "utf8");
  const css = await readFile(new URL("../src/styles/components/refined-symbols.css", import.meta.url), "utf8");
  for (const theme of ["light", "dark"]) {
    const scope = css.split(`[data-theme="${theme}"]`)[1].split("}")[0];
    assert.ok(scope.includes(`[data-terminal-theme-tone="${theme}"]`));
    const skins = theme === "light" ? ["warm-paper", "sunrise", "linen", "latte"] : ["classic-terminal"];
    for (const skin of skins) assert.ok(scope.includes(`[data-terminal-panel-skin="${skin}"]`));
    const palette = master.split(`.${theme} {`).find(block => block.trimStart().startsWith("--blue:"));
    const colors = [...palette.split("}")[0].matchAll(/--(\w+): (#[\da-f]+);/g)];
    assert.equal(colors.length, 12);
    for (const [, tone, hex] of colors) assert.ok(scope.includes(`--symbol-${tone}: ${hex};`));
  }
});

test("state icons inherit colors and panel icons share their toolbar counterparts", () => {
  for (const name of ["Check", "Cloud", "CircleStop", "Filter", "Link2", "Minus", "Square", "Restore", "X"]) {
    assert.doesNotMatch(mod.icon(name, "refined"), /style="color:/, name);
  }
  assert.match(mod.icon("Copy", "refined"), /data-refined-symbol="copy"/);
  assert.match(mod.icon("Restore", "refined"), /data-refined-symbol="restore"/);
  for (const [toolbar, panel] of Object.entries({
    StatsIcon: "BarChart3", SystemResourcesIcon: "Cpu", ReplayIcon: "Activity",
    GitIcon: "GitBranch", FilesIcon: "Folder", ProvidersIcon: "ArrowLeftRight",
  })) assert.equal(mod.icon(toolbar, "refined"), mod.icon(panel, "refined"));
});

test("each folder instance owns its gradient id so project accents do not leak", () => {
  const html = mod.twice("Folder");
  const ids = [...html.matchAll(/id="([^"]*folder-back)"/g)].map((match) => match[1]);
  assert.equal(ids.length, 2);
  assert.notEqual(ids[0], ids[1]);
  for (const id of ids) assert.match(html, new RegExp(`url\\(#${id}\\)`));
});

test("project tree sheen and terminal gradients are scoped per instance", () => {
  for (const name of ["Pin", "Terminal", "Play"]) {
    const ids = [...mod.twice(name).matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
    assert.ok(ids.length >= 2, name);
    assert.equal(new Set(ids).size, ids.length, name);
  }
});

test("CLI logos are normalized into the same 18/24 safe area as function glyphs", () => {
  const logo = mod.node("refined", { size: 17, cliTool: "codex" });
  assert.match(logo, /^<svg width="17" height="17" viewBox="0 0 24 24"/);
  assert.match(logo, /<svg x="3" y="3" width="18" height="18">/);
  assert.match(mod.node("refined", { size: 17 }), /^<svg[^>]*width="17" height="17"/);
});

test("sidebar expanded/collapsed and left/right layouts follow both toggle directions", () => {
  for (const collapsed of [true, false]) {
    for (const side of ["left", "right"]) {
      const classic = mod.header("classic", collapsed, side);
      assert.doesNotMatch(classic, /data-home-icon/);
      assert.match(mod.header("refined", collapsed, side), /data-home-icon/);
      assert.equal(mod.header("classic", collapsed, side), classic);
    }
  }
});

test("project tree retains the original gradients, custom and brand identities", () => {
  assert.match(mod.node("refined", {}), /var\(--node-accent, #4B95FB\)/);
  assert.match(mod.node("refined", { fallback: "terminal" }), /home-terminal-body/);
  assert.doesNotMatch(mod.node("classic", {}), /linearGradient|data-refined-symbol/);
  for (const props of [
    { mark: "🚀" }, { iconKey: "brand-feishu" }, { iconKey: "copilot" },
    { cliTool: "codex" },
  ]) {
    assert.equal(mod.node("classic", props), mod.node("refined", props));
  }
  assert.equal(mod.brand("classic"), mod.brand("refined"));
});

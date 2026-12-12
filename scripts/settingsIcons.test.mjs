import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

// Render the hand-drawn settings icon set without starting Vite or the desktop app.
const output = await mkdtemp(join(tmpdir(), 'cli-settings-icons-'));
after(() => rm(output, { recursive: true, force: true }));
const file = join(output, 'render.mjs');

await build({
  stdin: {
    resolveDir: process.cwd(), loader: 'tsx', contents: `
      import { createElement } from 'react';
      import { renderToStaticMarkup } from 'react-dom/server';
      import { Settings2 } from 'lucide-react';
      import {
        SETTINGS_NAV_ICONS,
        SETTINGS_STRUCTURE_GLYPHS,
        SettingsGlyph,
      } from './src/features/settings/components/SettingsIcons';
      import { SettingsNav } from './src/features/settings/components/SettingsNav';
      import { useSettingsStore } from './src/shared/preferences/settingsStore';

      export const navIconNames = Object.keys(SETTINGS_NAV_ICONS);
      export const glyphNames = Object.keys(SETTINGS_STRUCTURE_GLYPHS);

      export function renderNavIcon(name) {
        const Icon = SETTINGS_NAV_ICONS[name];
        return renderToStaticMarkup(createElement(Icon, { size: 18 }));
      }

      export function renderGlyph(name) {
        const Glyph = SETTINGS_STRUCTURE_GLYPHS[name];
        return renderToStaticMarkup(createElement(Glyph, { size: 16 }));
      }

      export function renderStructurePair() {
        return renderToStaticMarkup(createElement(SettingsGlyph, {
          name: 'folder', classic: Settings2, size: 16,
        }));
      }

      export function renderNav(style) {
        useSettingsStore.setState({ settingsIconStyle: style });
        return renderToStaticMarkup(createElement(SettingsNav, {
          tabs: [
            { id: 'general', label: 'General', icon: Settings2 },
            { id: 'tools', label: 'Tools', icon: Settings2 },
          ],
          activeTab: 'tools',
          onChange: () => {},
        }));
      }

      export function defaultIconStyle() {
        return useSettingsStore.getInitialState().settingsIconStyle;
      }
    `,
  },
  bundle: true, platform: 'node', format: 'esm', jsx: 'automatic', outfile: file,
  banner: { js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);' },
  plugins: [{
    name: 'settings-i18n-fixture',
    setup(plugin) {
      plugin.onResolve({ filter: /shared\/i18n\/index$/ }, () => ({ path: 'i18n', namespace: 'settings-fixture' }));
      plugin.onLoad({ filter: /.*/, namespace: 'settings-fixture' }, () => ({
        contents: 'export const useI18n = () => ({ t: key => key });', loader: 'js',
      }));
    },
  }],
});

const mod = await import(pathToFileURL(file).href);

test('all settings categories and in-page glyphs use unboxed V7 symbols', () => {
  assert.equal(mod.navIconNames.length, 21);
  assert.equal(mod.glyphNames.length, 33);
  for (const [names, render, size] of [
    [mod.navIconNames, mod.renderNavIcon, 18], [mod.glyphNames, mod.renderGlyph, 16],
  ]) {
    for (const name of names) {
      const html = render(name);
      assert.match(html, /viewBox="0 0 24 24"/, name);
      assert.ok(html.includes(`width="${size}" height="${size}"`), name);
      assert.match(html, /data-refined-symbol=/, name);
      assert.match(html, /color:var\(--symbol-/, name);
      assert.doesNotMatch(html, /settings-nav-tile|--nav-tile|linearGradient/, name);
      assert.match(html, /aria-hidden="true"/, name);
    }
  }
});

test('structure icons keep a classic lucide fallback', async () => {
  const source = await readFile(
    new URL('../src/features/settings/components/SettingsIcons.tsx', import.meta.url),
    'utf8',
  );
  assert.match(source, /state\.settingsIconStyle === "refined"/);
  assert.match(source, /return <Classic \{\.\.\.props\} \/>/);

  // SSR cannot observe setState through useSyncExternalStore, so the refined
  // default is rendered and the fallback branch is verified from source.
  const refined = mod.renderStructurePair();
  assert.match(refined, /data-refined-symbol="files"/);
});

test('nav switches size and icon-style marker with the preference', async () => {
  const refined = mod.renderNav('refined');
  assert.match(refined, /data-icon-style="refined"/);
  assert.match(refined, /width="18" height="18"/);

  const source = await readFile(
    new URL('../src/features/settings/components/SettingsNav.tsx', import.meta.url),
    'utf8',
  );
  assert.match(source, /data-icon-style=\{iconStyle\}/);
  assert.match(source, /strokeWidth=\{1\.65\}/);
});

test('fresh installs default to refined icons', () => {
  assert.equal(mod.defaultIconStyle(), 'refined');
});

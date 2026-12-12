import type { ComponentType, SVGProps } from "react";
import type { LucideIcon } from "lucide-react";
import { useSettingsStore } from "../../../shared/preferences/settingsStore";
import { RefinedSymbol, type SymbolName } from "../../../shared/ui/refinedSymbols";

export interface SettingsGlyphProps extends Omit<SVGProps<SVGSVGElement>, "width" | "height"> {
  size?: number | string;
}

export type SettingsIconComponent = ComponentType<SettingsGlyphProps>;

/** 设置分类 id；与 SettingsModal 的 SettingsTab 保持一致。 */
export type SettingsNavIconKey =
  | "general"
  | "extensions"
  | "desktop-pet"
  | "developer"
  | "sidebar"
  | "terminal-theme"
  | "shortcuts"
  | "templates"
  | "native-providers"
  | "sponsors"
  | "model-pricing"
  | "cc-connect"
  | "ssh-hosts"
  | "proxy"
  | "sync"
  | "history-sources"
  | "hooks"
  | "statusline"
  | "terminal-status-bar"
  | "command-suggestions"
  | "about";

function settingsIcon(symbol: SymbolName, defaultSize = 24): SettingsIconComponent {
  return function SettingsSymbol({ size = defaultSize, ...props }) {
    return <RefinedSymbol {...props} symbol={symbol} size={size} />;
  };
}

export const SETTINGS_NAV_ICONS: Record<SettingsNavIconKey, SettingsIconComponent> = {
  general: settingsIcon("general", 18),
  "terminal-theme": settingsIcon("terminal", 18),
  shortcuts: settingsIcon("keys", 18),
  templates: settingsIcon("template", 18),
  "native-providers": settingsIcon("providers", 18),
  extensions: settingsIcon("puzzle", 18),
  "model-pricing": settingsIcon("coins", 18),
  "cc-connect": settingsIcon("remote", 18),
  "ssh-hosts": settingsIcon("ssh", 18),
  proxy: settingsIcon("globe", 18),
  sync: settingsIcon("sync", 18),
  "history-sources": settingsIcon("history", 18),
  hooks: settingsIcon("hooks", 18),
  sidebar: settingsIcon("left", 18),
  "desktop-pet": settingsIcon("pet", 18),
  developer: settingsIcon("developer", 18),
  sponsors: settingsIcon("partners", 18),
  about: settingsIcon("about", 18),
  statusline: settingsIcon("status", 18),
  "terminal-status-bar": settingsIcon("termInfo", 18),
  "command-suggestions": settingsIcon("suggest", 18),
};

export const SETTINGS_STRUCTURE_GLYPHS = {
  globe: settingsIcon("globe"),
  globe2: settingsIcon("world"),
  link: settingsIcon("link"),
  bell: settingsIcon("bell"),
  arrowsLeftRight: settingsIcon("providers"),
  brain: settingsIcon("brain"),
  route: settingsIcon("route"),
  server: settingsIcon("server"),
  hardDrive: settingsIcon("disk"),
  sparkles: settingsIcon("stars"),
  gift: settingsIcon("gift"),
  bot: settingsIcon("bot"),
  braces: settingsIcon("braces"),
  bookOpen: settingsIcon("book"),
  cat: settingsIcon("cat"),
  history: settingsIcon("history"),
  gitBranch: settingsIcon("git"),
  cpu: settingsIcon("cpu"),
  bug: settingsIcon("bug"),
  monitorCog: settingsIcon("monitor"),
  eyeOff: settingsIcon("eyeOff"),
  folder: settingsIcon("files"),
  folderOpen: settingsIcon("openFolder"),
  fileCode: settingsIcon("codeFile"),
  folderClock: settingsIcon("recent"),
  keyRound: settingsIcon("key"),
  volume: settingsIcon("volume"),
  helpCircle: settingsIcon("help"),
  terminal: settingsIcon("terminal"),
  database: settingsIcon("data"),
  wrench: settingsIcon("wrench"),
  shield: settingsIcon("shield"),
  plug: settingsIcon("plug"),
} as const;

export type SettingsStructureGlyphName = keyof typeof SETTINGS_STRUCTURE_GLYPHS;

export function SettingsGlyph({
  name,
  classic,
  ...props
}: {
  name: SettingsStructureGlyphName;
  classic: LucideIcon;
} & SettingsGlyphProps) {
  const refined = useSettingsStore((state) => state.settingsIconStyle === "refined");
  const Classic = classic;
  if (!refined) return <Classic {...props} />;
  const Refined = SETTINGS_STRUCTURE_GLYPHS[name];
  return <Refined {...props} />;
}

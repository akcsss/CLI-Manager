import { forwardRef, useId, type ComponentType, type ReactNode } from "react";
import type { LucideProps } from "lucide-react";
import * as Classic from "./icons";
import { useSettingsStore } from "../preferences/settingsStore";

// 项目树沿用原有分层图标，不随首页操作图标重绘。文件夹的渐变按实例取项目强调色。
interface TreeIconSpec {
  color?: string;
  detail?: string;
  body?: ReactNode | ((uid: string) => ReactNode);
}

/** 实心剪影 + 顶部白色高光，高光渐变按实例 id 引用，避免多实例串用。 */
function Solid({ uid, d, opacity }: { uid: string; d: string; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <path d={d} fill="currentColor" stroke="none" />
      <path d={d} fill={`url(#${uid}-sheen)`} stroke="none" />
    </g>
  );
}

function Sheen({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#fff" stopOpacity="0.34" />
        <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

function createTreeIcon(
  name: string,
  Original: ComponentType<LucideProps>,
  spec: TreeIconSpec,
) {
  const Icon = forwardRef<SVGSVGElement, LucideProps>(function TreeIcon(originalProps, ref) {
    const refined = useSettingsStore((state) => state.settingsIconStyle === "refined");
    const uid = useId().replace(/:/g, "");
    if (!refined) return <Original ref={ref} {...originalProps} />;
    const { size = 24, strokeWidth, absoluteStrokeWidth, children, style, ...props } = originalProps;
    const weight = strokeWidth ?? 1.65;
    const width = absoluteStrokeWidth ? Number(weight) * 24 / Number(size) : weight;
    const body = typeof spec.body === "function" ? spec.body(uid) : spec.body;
    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...props}
        style={spec.color ? { color: spec.color, ...style } : style}
        data-home-icon={name}
      >
        {body ?? <path d={spec.detail} />}
        {children}
      </svg>
    );
  });
  Icon.displayName = `Tree${name}`;
  return Icon;
}
export const AlertTriangle = createTreeIcon(
  "AlertTriangle",
  Classic.AlertTriangle,
  {
    body: (
      <>
        <path d="M10.3 4.3a2 2 0 0 1 3.4 0l7.3 12.7a2 2 0 0 1-1.7 3H4.7a2 2 0 0 1-1.7-3Z" fill="currentColor" fillOpacity="0.16" />
        <path d="M12 9.3v4.2" strokeWidth="1.9" />
        <circle cx="12" cy="16.6" r="1.1" fill="currentColor" stroke="none" />
      </>
    ),
  },
);

export const ChevronRight = createTreeIcon(
  "ChevronRight",
  Classic.ChevronRight,
  {
    detail: "m9.5 6.5 5.5 5.5-5.5 5.5",
  },
);

export const Folder = createTreeIcon(
  "Folder",
  Classic.Folder,
  {
    color: "var(--node-accent, #4B95FB)",
    body: (uid) => (
      <>
        <defs>
          <linearGradient id={`${uid}-folder-back`} x1="3" y1="4" x2="21" y2="10" gradientUnits="userSpaceOnUse">
            <stop style={{ stopColor: "color-mix(in srgb, var(--node-accent, #4B95FB) 80%, white)" }} />
            <stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--node-accent, #4B95FB) 88%, black)" }} />
          </linearGradient>
          <linearGradient id={`${uid}-folder-front`} x1="12" y1="8.6" x2="12" y2="20" gradientUnits="userSpaceOnUse">
            <stop style={{ stopColor: "color-mix(in srgb, var(--node-accent, #4B95FB) 58%, white)" }} />
            <stop offset="1" stopColor="var(--node-accent, #4B95FB)" />
          </linearGradient>
        </defs>
        <path stroke="none" fill={`url(#${uid}-folder-back)`} d="M3 6.3A2.3 2.3 0 0 1 5.3 4h3.9c.62 0 1.22.25 1.66.7l1.5 1.5h6.34A2.3 2.3 0 0 1 21 8.5v9.2a2.3 2.3 0 0 1-2.3 2.3H5.3A2.3 2.3 0 0 1 3 17.7Z" />
        <path stroke="none" fill={`url(#${uid}-folder-front)`} d="M3 10.3a1.7 1.7 0 0 1 1.7-1.7h14.6a1.7 1.7 0 0 1 1.7 1.7v7.4a2.3 2.3 0 0 1-2.3 2.3H5.3A2.3 2.3 0 0 1 3 17.7Z" />
        <path d="M4.8 9.35h14.4" stroke="#fff" strokeOpacity="0.5" strokeWidth="0.9" fill="none" />
      </>
    ),
  },
);

/** 项目树终端保留深色圆角屏和绿色提示符。 */
function terminalBody(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-home-terminal-body`} x1="12" y1="3.5" x2="12" y2="20.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#46464C" />
          <stop offset="1" stopColor="#1C1C1F" />
        </linearGradient>
      </defs>
      <rect x="2.75" y="3.5" width="18.5" height="17" rx="4.4" fill={`url(#${uid}-home-terminal-body)`} stroke="none" />
      <rect x="3.25" y="4" width="17.5" height="16" rx="3.9" fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="1" />
      <path d="M7.2 8.9 10.9 12l-3.7 3.1" stroke="#32D74B" strokeWidth="2.1" fill="none" />
      <path d="M12.9 15.3h4.1" stroke="#F5F5F7" strokeWidth="2.1" fill="none" />
    </>
  );
}

export const Terminal = createTreeIcon(
  "Terminal",
  Classic.Terminal,
  {
    color: "#34C759",
    body: terminalBody,
  },
);

export const Link2 = createTreeIcon(
  "Link2",
  Classic.Link2,
  {
    detail: "M10.6 13.4a3.7 3.7 0 0 0 5.2 0l3-3a3.7 3.7 0 0 0-5.2-5.2l-1.1 1.1m.9 4.1a3.7 3.7 0 0 0-5.2 0l-3 3a3.7 3.7 0 0 0 5.2 5.2l1.1-1.1",
  },
);

export const Pin = createTreeIcon(
  "Pin",
  Classic.Pin,
  {
    color: "#FF9F0A",
    body: (uid) => (
      <>
        <Sheen uid={uid} />
        <path d="M12 14.4v6.4" strokeWidth="1.9" strokeOpacity="0.6" />
        <Solid uid={uid} d="M8.7 3h6.6a.9.9 0 0 1 .72 1.44L15 5.8v3.6l2.65 2.9a1 1 0 0 1-.74 1.68H7.1a1 1 0 0 1-.74-1.68L9 9.4V5.8L7.98 4.44A.9.9 0 0 1 8.7 3Z" />
      </>
    ),
  },
);

export const Play = createTreeIcon(
  "Play",
  Classic.Play,
  {
    color: "#34C759",
    body: (uid) => (
      <>
        <Sheen uid={uid} />
        <Solid uid={uid} d="M7 5.3c0-1 .9-1.6 1.75-1.1l11.1 6.6c.85.5.85 1.85 0 2.35L8.75 19.8C7.9 20.3 7 19.7 7 18.7Z" />
      </>
    ),
  },
);

export const Plus = createTreeIcon(
  "Plus",
  Classic.Plus,
  {
    color: "#007AFF",
    detail: "M12 5v14M5 12h14",
  },
);

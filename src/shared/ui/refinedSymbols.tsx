import { forwardRef, type ComponentType, type SVGProps } from "react";
import type { LucideProps } from "lucide-react";
import { useSettingsStore } from "../preferences/settingsStore";

// docs/design/home-icons-apple-v7.html 的纯符号层。沿用母版 ID，复用几何而不依赖页面内的 SVG ID。
const leftMark = (
  <>
    <path fill="none" stroke="currentColor" strokeWidth="2.05" d="M6 4h12q4 0 4 4v8q0 4-4 4H6q-4 0-4-4V8q0-4 4-4Z" />
    <rect x="4.6" y="6.6" width="4.4" height="10.8" rx="1.15" />
  </>
);

const rightMark = (
  <>
    <path fill="none" stroke="currentColor" strokeWidth="2.05" d="M6 4h12q4 0 4 4v8q0 4-4 4H6q-4 0-4-4V8q0-4 4-4Z" />
    <rect x="15" y="6.6" width="4.4" height="10.8" rx="1.15" />
  </>
);

const topMark = (
  <>
    <path fill="none" stroke="currentColor" strokeWidth="2.05" d="M6 4h12q4 0 4 4v8q0 4-4 4H6q-4 0-4-4V8q0-4 4-4Z" />
    <rect x="4.6" y="6.6" width="14.8" height="3.5" rx="1.15" />
  </>
);

const settingsMark = (
  <>
    <path d="M10 1.5h4l.9 2.6 2.2 1 2.6-1.1 2.1 3.7-1.9 2.2v3.9l1.9 2.2-2.1 3.7-2.6-1-2.2 1-.9 2.8h-4l-.9-2.8-2.2-1-2.6 1L2.2 16l1.9-2.2V9.9L2.2 7.7 4.3 4l2.6 1.1 2.2-1ZM12 5.6a6.4 6.4 0 1 0 0 12.8 6.4 6.4 0 1 0 0-12.8Z" />
    <circle cx="12" cy="12" r="3.65" fill="none" stroke="currentColor" strokeWidth="2.15" opacity="0.83" />
  </>
);

const symbols = {
  // 终端工具栏
  new: {
    tone: "blue",
    body: (
      <>
        <circle cx="12" cy="12" r="9.6" fill="none" stroke="currentColor" strokeWidth="2.25" />
        <path fill="none" stroke="currentColor" strokeWidth="2.6" d="M7.5 12h9M12 7.5v9" />
      </>
    ),
  },
  template: {
    tone: "violet",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.3" d="M3.4 15V5.8q0-3 3-3h9.5" opacity="0.66" />
        <path fill="none" stroke="currentColor" strokeWidth="2.2" d="M10 6.7h8q3 0 3 3V18q0 3-3 3h-8q-3 0-3-3V9.7q0-3 3-3Z" />
        <path fill="none" stroke="currentColor" strokeWidth="1.95" d="m10.6 11.5 2.3 2.3-2.3 2.3m5 0h1.8" />
      </>
    ),
  },
  full: {
    tone: "teal",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.8" d="M3.6 9V6q0-2.4 2.4-2.4h3m6 0h3q2.4 0 2.4 2.4v3m0 6v3q0 2.4-2.4 2.4h-3m-6 0H6q-2.4 0-2.4-2.4v-3" />
      </>
    ),
  },
  exit: {
    tone: "teal",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.8" d="M3.6 9h3Q9 9 9 6.6v-3M15 3.6v3Q15 9 17.4 9h3M3.6 15h3Q9 15 9 17.4v3M15 20.4v-3q0-2.4 2.4-2.4h3" />
      </>
    ),
  },
  history: {
    tone: "amber",
    body: (
      <>
        <circle cx="12" cy="12" r="9.3" fill="none" stroke="currentColor" strokeWidth="2.25" />
        <path fill="none" stroke="currentColor" strokeWidth="2.25" d="M12 6.6V12l3.8 2.3" />
      </>
    ),
  },
  replay: {
    tone: "pink",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.35" d="M3.6 8.6A9 9 0 1 1 4 16" />
        <path d="M2 4.4q0-1.1.9-.3l5 5Q9 10.2 7.4 10.2H3q-1 0-1-1Z" />
        <path d="M10 8.4q0-1.1 1-.6l5.7 3.5q1 .7 0 1.4L11 16.2q-1 .5-1-.5Z" />
      </>
    ),
  },
  git: {
    tone: "orange",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.45" d="M6 8v8m12-8c0 5.3-8.6 2.4-11.2 8" />
        <circle cx="6" cy="5.4" r="2.8" fill="none" stroke="currentColor" strokeWidth="2.1" />
        <circle cx="6" cy="18.6" r="2.8" fill="none" stroke="currentColor" strokeWidth="2.1" />
        <circle cx="18" cy="5.4" r="2.8" fill="none" stroke="currentColor" strokeWidth="2.1" />
      </>
    ),
  },
  files: {
    tone: "sky",
    body: (
      <>
        <path d="M1.6 8V6.6q0-2.9 3-2.9h4.1c1.6 0 2.3 2.6 4 2.6H19q3.4 0 3.4 3.3V14H1.6Z" opacity="0.62" />
        <path d="M1.6 9.1H22.4V17q0 3.4-3.4 3.4H5q-3.4 0-3.4-3.4Z" />
      </>
    ),
  },
  stats: {
    tone: "green",
    body: (
      <>
        <rect x="2.6" y="11" width="4.9" height="10" rx="1.6" opacity="0.7" />
        <rect x="9.55" y="2.6" width="4.9" height="18.4" rx="1.6" />
        <rect x="16.5" y="6.9" width="4.9" height="14.1" rx="1.6" opacity="0.85" />
      </>
    ),
  },
  providers: {
    tone: "indigo",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.75" d="M3.4 7.4h17.2M16.4 3.2l4.2 4.2-4.2 4.2" />
        <path fill="none" stroke="currentColor" strokeWidth="2.75" d="M20.6 16.6H3.4m4.2-4.2-4.2 4.2 4.2 4.2" opacity="0.78" />
      </>
    ),
  },
  cpu: {
    tone: "graphite",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="1.9" d="M8 1.9v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3M19 8h3m-3 4h3m-3 4h3" opacity="0.76" />
        <path d="M8 4.3h8q3.7 0 3.7 3.7v8q0 3.7-3.7 3.7H8q-3.7 0-3.7-3.7V8q0-3.7 3.7-3.7ZM9 7Q7 7 7 9v6q0 2 2 2h6q2 0 2-2V9q0-2-2-2Z" />
        <rect x="9" y="9" width="6" height="6" rx="1.4" opacity="0.78" />
      </>
    ),
  },
  layers: {
    tone: "violet",
    body: (
      <>
        <path d="M10.7 2.4q1.3-.6 2.6 0l8 4q1.4.7 0 1.5l-8 4.1q-1.3.6-2.6 0L2.7 7.9q-1.4-.8 0-1.5Z" />
        <path d="m5 11 5.7 2.9q1.3.6 2.6 0L19 11l2.3 1.1q1.4.7 0 1.4l-8 4q-1.3.6-2.6 0l-8-4q-1.4-.7 0-1.4Z" opacity="0.76" />
        <path d="m5 16.4 5.7 2.9q1.3.6 2.6 0l5.7-2.9 2.3 1.1q1.4.7 0 1.4l-8 4q-1.3.6-2.6 0l-8-4q-1.4-.7 0-1.4Z" opacity="0.5" />
      </>
    ),
  },
  // 标签与窗口
  terminal: {
    tone: "black",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="3.1" d="M3.5 5.8 10 12l-6.5 6.2" />
        <path fill="none" stroke="currentColor" strokeWidth="2.7" d="M12.6 18.2h8" opacity="0.9" />
      </>
    ),
  },
  launch: {
    tone: "black",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.25" d="M10 4H6Q3 4 3 7v10q0 3 3 3h12q3 0 3-3v-4" opacity="0.72" />
        <path fill="none" stroke="currentColor" strokeWidth="2.7" d="M12 12 21 3m-6.3 0H21v6.3" />
      </>
    ),
  },
  splitX: {
    tone: "blue",
    body: (
      <>
        <rect x="2" y="3.6" width="8.7" height="16.8" rx="2.3" opacity="0.59" />
        <rect x="13.3" y="3.6" width="8.7" height="16.8" rx="2.3" />
      </>
    ),
  },
  splitY: {
    tone: "blue",
    body: (
      <>
        <rect x="2.5" y="3" width="19" height="7.7" rx="2.2" opacity="0.59" />
        <rect x="2.5" y="13.3" width="19" height="7.7" rx="2.2" />
      </>
    ),
  },
  expand: {
    tone: "teal",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.75" d="M3.8 13.5v6.7h6.7M3.8 20.2l6.3-6.3m3.4-10.1h6.7v6.7m0-6.7-6.3 6.3" />
      </>
    ),
  },
  shrink: {
    tone: "teal",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.75" d="M3 13.6h7.4V21m0-7.4L4 20M13.6 3v7.4H21m-7.4 0L20 4" />
      </>
    ),
  },
  undo: {
    tone: "violet",
    body: (
      <>
        <path d="M2 10q-1-1 0-2l7-5.2q1.5-1 1.5.8v3.5q11.8 0 11.2 13-.2 1.3-1.1.1-2.6-8.1-10.1-7.5v3.4q0 1.6-1.4.6Z" />
      </>
    ),
  },
  cloud: {
    tone: "sky",
    body: (
      <>
        <path d="M6.2 19a5 5 0 0 1-1-9.9 7 7 0 0 1 13.6.3 4.9 4.9 0 0 1-1 9.6Z" />
      </>
    ),
  },
  minus: {
    tone: "graphite",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.75" d="M4 12h16" />
      </>
    ),
  },
  square: {
    tone: "graphite",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.4" d="M6.7 4h10.6Q20 4 20 6.7v10.6q0 2.7-2.7 2.7H6.7Q4 20 4 17.3V6.7Q4 4 6.7 4Z" />
      </>
    ),
  },
  restore: {
    tone: "graphite",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.3" d="M8 5q0-2 2.5-2h8Q21 3 21 5.5v8q0 2.5-2 2.5" opacity="0.76" />
        <path fill="none" stroke="currentColor" strokeWidth="2.4" d="M5.5 8H13q3 0 3 3v7q0 3-3 3H6q-3 0-3-3v-7q0-3 2.5-3Z" />
      </>
    ),
  },
  x: {
    tone: "graphite",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="3.1" d="M5 5l14 14M5 19 19 5" />
      </>
    ),
  },
  // 布局
  left: {
    tone: "blue",
    body: leftMark,
  },
  right: {
    tone: "blue",
    body: rightMark,
  },
  top: {
    tone: "blue",
    body: topMark,
  },
  bottom: {
    tone: "blue",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.05" d="M6 4h12q4 0 4 4v8q0 4-4 4H6q-4 0-4-4V8q0-4 4-4Z" />
        <rect x="4.6" y="13.9" width="14.8" height="3.5" rx="1.15" />
      </>
    ),
  },
  leftOpen: {
    tone: "blue",
    body: (
      <>
        {leftMark}
        <path fill="none" stroke="currentColor" strokeWidth="2.15" d="m13 9 3 3-3 3" />
      </>
    ),
  },
  leftClose: {
    tone: "blue",
    body: (
      <>
        {leftMark}
        <path fill="none" stroke="currentColor" strokeWidth="2.15" d="m16 9-3 3 3 3" />
      </>
    ),
  },
  rightOpen: {
    tone: "blue",
    body: (
      <>
        {rightMark}
        <path fill="none" stroke="currentColor" strokeWidth="2.15" d="m11 9-3 3 3 3" />
      </>
    ),
  },
  rightClose: {
    tone: "blue",
    body: (
      <>
        {rightMark}
        <path fill="none" stroke="currentColor" strokeWidth="2.15" d="m8 9 3 3-3 3" />
      </>
    ),
  },
  topOpen: {
    tone: "blue",
    body: (
      <>
        {topMark}
        <path fill="none" stroke="currentColor" strokeWidth="2.15" d="m9 13 3 2.9 3-2.9" />
      </>
    ),
  },
  topClose: {
    tone: "blue",
    body: (
      <>
        {topMark}
        <path fill="none" stroke="currentColor" strokeWidth="2.15" d="m9 15.9 3-2.9 3 2.9" />
      </>
    ),
  },
  reset: {
    tone: "indigo",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.6" d="M3.6 9a8.7 8.7 0 1 1 .9 8M3.6 3v6h6" />
      </>
    ),
  },
  more: {
    tone: "graphite",
    body: (
      <>
        <circle cx="4.7" cy="12" r="2.2" />
        <circle cx="12" cy="12" r="2.2" />
        <circle cx="19.3" cy="12" r="2.2" />
      </>
    ),
  },
  // 项目操作
  add: {
    tone: "blue",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="3.35" d="M4 12h16M12 4v16" />
      </>
    ),
  },
  copy: {
    tone: "blue",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.2" d="M4 15q-1.6-.8-1.6-3.2V5.5Q2.4 2.4 5.5 2.4h6.3q2.6 0 3.2 1.6" opacity="0.78" />
        <rect x="6.7" y="6.7" width="14.8" height="14.8" rx="3.4" />
      </>
    ),
  },
  edit: {
    tone: "amber",
    body: (
      <>
        <path d="m3.4 15.9 11-11 4.7 4.7-11 11-5.8 1.1Zm12.4-12.4 1.1-1.1q1.8-1.8 3.6 0l1.1 1.1q1.8 1.8 0 3.6l-1.1 1.1Z" />
        <rect x="12.5" y="19.3" width="9" height="2.1" rx="1" opacity="0.7" />
      </>
    ),
  },
  delete: {
    tone: "red",
    body: (
      <>
        <path d="M5 8h14l-.9 10.5q-.3 3.2-3.3 3.2H9.2q-3 0-3.3-3.2ZM8.7 11l.4 7a.95.95 0 0 0 1.9 0l-.4-7a.95.95 0 0 0-1.9 0Zm4.7 0L13 18a.95.95 0 0 0 1.9 0l.4-7a.95.95 0 0 0-1.9 0Z" />
        <rect x="3" y="4" width="18" height="2.4" rx="1.2" />
        <rect x="8.3" y="2" width="7.4" height="3.2" rx="1.6" />
      </>
    ),
  },
  search: {
    tone: "blue",
    body: (
      <>
        <circle cx="10.1" cy="10.1" r="7.1" fill="none" stroke="currentColor" strokeWidth="2.75" />
        <path fill="none" stroke="currentColor" strokeWidth="3.2" d="m15.6 15.6 5.5 5.5" />
      </>
    ),
  },
  filter: {
    tone: "violet",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="3.1" d="M2.6 5.6h18.8M6 12h12m-8.3 6.4h4.6" />
      </>
    ),
  },
  locate: {
    tone: "sky",
    body: (
      <>
        <circle cx="12" cy="12" r="7.4" fill="none" stroke="currentColor" strokeWidth="2.3" />
        <path fill="none" stroke="currentColor" strokeWidth="2.4" d="M12 1.6V5m0 14v3.4M1.6 12H5m14 0h3.4" />
        <circle cx="12" cy="12" r="3.1" />
      </>
    ),
  },
  pin: {
    tone: "pink",
    body: (
      <>
        <path d="M9 6.6 15 3q1.3-1.4 2.5-.2l3.7 3.7q1.2 1.2-.2 2.5l-3.6 6q.4 3.3-3.2 5L4 9.8Q5.7 6.2 9 6.6Z" />
        <path fill="none" stroke="currentColor" strokeWidth="2.35" d="m9 15-6 6" />
      </>
    ),
  },
  openFolder: {
    tone: "sky",
    body: (
      <>
        <path d="M2 17V6.4q0-2.9 3-2.9h4l3.2 2.7h5.7q3 0 3 2.4H8q-2.8 0-3.7 2.5Z" opacity="0.66" />
        <path d="M2 18.7 6 12q.6-1.5 2.4-1.5H22q1.6 0 .8 1.6l-3.3 6.7q-.8 1.8-3 1.8H3.4q-2.4 0-1.4-1.9Z" />
      </>
    ),
  },
  addFolder: {
    tone: "sky",
    body: (
      <>
        <path d="M1.6 8V6.6q0-2.9 3-2.9h4.1c1.6 0 2.3 2.6 4 2.6H19q3.4 0 3.4 3.3v7.7q0 3.1-3.4 3.1H5q-3.4 0-3.4-3.1Zm9.3 1.3v3H8a1.1 1.1 0 1 0 0 2.2h2.9v2.9a1.1 1.1 0 1 0 2.2 0v-2.9H16a1.1 1.1 0 1 0 0-2.2h-2.9v-3a1.1 1.1 0 1 0-2.2 0Z" />
      </>
    ),
  },
  codeFile: {
    tone: "orange",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.1" d="M13.5 2.5H7q-3 0-3 3v13q0 3 3 3h10q3 0 3-3V9l-6.5-6.5V7Q13.5 9 16 9h4" />
        <path fill="none" stroke="currentColor" strokeWidth="1.9" d="m10 11.7-2.4 2.5 2.4 2.5m4-5 2.4 2.5-2.4 2.5" />
      </>
    ),
  },
  palette: {
    tone: "pink",
    body: (
      <>
        <path d="M12 2a10 10 0 0 0 0 20c2.5 0 3-1.8 2.2-3.5-1-2 .3-3.7 2.5-3.7h2c5.5 0 4.6-12.8-6.7-12.8ZM8 13a1.6 1.6 0 1 0-3.2 0A1.6 1.6 0 1 0 8 13ZM10 8a1.6 1.6 0 1 0-3.2 0A1.6 1.6 0 1 0 10 8Zm5-1a1.6 1.6 0 1 0-3.2 0A1.6 1.6 0 1 0 15 7Zm4 3a1.6 1.6 0 1 0-3.2 0A1.6 1.6 0 1 0 19 10Z" />
      </>
    ),
  },
  // 通用操作
  play: {
    tone: "green",
    body: (
      <>
        <path d="M5.4 4.8q0-3.2 2.9-1.6l12 7.1q2.7 1.7 0 3.4l-12 7.1q-2.9 1.6-2.9-1.6Z" />
      </>
    ),
  },
  stop: {
    tone: "red",
    body: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="3.2" />
      </>
    ),
  },
  check: {
    tone: "green",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="3.4" d="m3 12.5 5.9 5.9L21 5.9" />
      </>
    ),
  },
  down: {
    tone: "graphite",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="3.2" d="m4.8 8.6 7.2 7.2 7.2-7.2" />
      </>
    ),
  },
  rightArrow: {
    tone: "graphite",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="3.2" d="m8.6 4.8 7.2 7.2-7.2 7.2" />
      </>
    ),
  },
  settings: {
    tone: "graphite",
    body: settingsMark,
  },
  command: {
    tone: "violet",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.35" d="M9.1 9.1H6.2a2.9 2.9 0 1 1 2.9-2.9v11.6a2.9 2.9 0 1 1-2.9-2.9h11.6a2.9 2.9 0 1 1-2.9 2.9V6.2a2.9 2.9 0 1 1 2.9 2.9Z" />
      </>
    ),
  },
  puzzle: {
    tone: "orange",
    body: (
      <>
        <path d="M2.8 7.7q0-2 2-2h3.6a3 3 0 1 1 5.9 0h2.3q2 0 2 2v2.2a3.1 3.1 0 1 1 0 6.1v3.1q0 2-2 2h-3a3.1 3.1 0 1 0-6 0H4.8q-2 0-2-2v-3.3a3 3 0 1 0 0-5.8Z" />
      </>
    ),
  },
  partners: {
    tone: "pink",
    body: (
      <>
        <path d="M12 21.5C8.6 19.2 1.6 14.6 1.6 9.2c0-6.8 7.1-8.1 10.4-3.7 3.3-4.4 10.4-3.1 10.4 3.7 0 5.4-7 10-10.4 12.3Z" />
      </>
    ),
  },
  sync: {
    tone: "teal",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.55" d="M3 9A9.4 9.4 0 0 1 19 6l2 3M21 3.5V9h-5.5" />
        <path fill="none" stroke="currentColor" strokeWidth="2.55" d="M21 15A9.4 9.4 0 0 1 5 18l-2-3m0 5.5V15h5.5" opacity="0.78" />
      </>
    ),
  },
  link: {
    tone: "sky",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.65" d="M10 6.5 12 4.5a5.3 5.3 0 0 1 7.5 7.5l-2 2m-3.5 3.5-2 2A5.3 5.3 0 0 1 4.5 12l2-2M9 15l6-6" />
      </>
    ),
  },
  // 设置导航
  general: {
    tone: "graphite",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.35" d="M2.8 6.6h2m7.2 0h9.2m-18.4 11H12m7.2 0h2" />
        <circle cx="8.4" cy="6.6" r="3.6" fill="none" stroke="currentColor" strokeWidth="2.25" />
        <circle cx="15.6" cy="17.6" r="3.6" fill="none" stroke="currentColor" strokeWidth="2.25" />
      </>
    ),
  },
  keys: {
    tone: "indigo",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.05" d="M5 5h14q3.4 0 3.4 3.2v7.6q0 3.2-3.4 3.2H5q-3.4 0-3.4-3.2V8.2Q1.6 5 5 5Z" />
        <path fill="none" stroke="currentColor" strokeWidth="2" d="M5.6 9h.1m4.1 0h.1m4.1 0h.1m4.1 0h.1M5.6 12h.1m4.1 0h.1m4.1 0h.1m4.1 0h.1M8.8 15.3h6.4" />
      </>
    ),
  },
  coins: {
    tone: "amber",
    body: (
      <>
        <circle cx="12" cy="12" r="9.6" fill="none" stroke="currentColor" strokeWidth="2.1" />
        <path fill="none" stroke="currentColor" strokeWidth="1.95" d="M15 8.7c-1.1-2.5-6.2-2-6.2.9S15.3 11 15.3 14.5c0 2.6-5.4 3.3-6.7.7M12 5.6v1.3m0 10.2v1.3" />
      </>
    ),
  },
  remote: {
    tone: "sky",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.3" d="M5 4.7a10.1 10.1 0 0 0 0 14.6m14-14.6a10.1 10.1 0 0 1 0 14.6" opacity="0.72" />
        <path fill="none" stroke="currentColor" strokeWidth="2.3" d="M8.4 8a5.25 5.25 0 0 0 0 8m7.2-8a5.25 5.25 0 0 1 0 8" />
        <circle cx="12" cy="12" r="2.35" />
      </>
    ),
  },
  ssh: {
    tone: "black",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.05" d="M6 4h12q4 0 4 4v8q0 4-4 4H6q-4 0-4-4V8q0-4 4-4Z" />
        <path fill="none" stroke="currentColor" strokeWidth="2.1" d="m6.2 9.4 2.7 2.7-2.7 2.7m5.9 0h4.2" />
      </>
    ),
  },
  globe: {
    tone: "sky",
    body: (
      <>
        <circle cx="12" cy="12" r="9.6" fill="none" stroke="currentColor" strokeWidth="2" />
        <path fill="none" stroke="currentColor" strokeWidth="1.95" d="M12 2.4c-6.2 5.5-6.2 13.7 0 19.2 6.2-5.5 6.2-13.7 0-19.2ZM2.6 12h18.8" />
      </>
    ),
  },
  hooks: {
    tone: "orange",
    body: (
      <>
        <circle cx="10.4" cy="5.7" r="3.2" fill="none" stroke="currentColor" strokeWidth="2.6" />
        <path fill="none" stroke="currentColor" strokeWidth="2.5" d="M10.4 9v6.7a5.2 5.2 0 1 0 10.4 0v-3.1l-3.4 3.1" />
        <path fill="none" stroke="currentColor" strokeWidth="2" d="M2.7 12h3.6m-1.8-1.8v3.6" opacity="0.66" />
      </>
    ),
  },
  pet: {
    tone: "amber",
    body: (
      <>
        <path d="M5.4 16q6.6-12.5 13.2 0c2 3.8-.3 6.6-4.1 5.3q-2.5-.9-5 0C5.7 22.6 3.4 19.8 5.4 16Z" />
        <path d="M1.9 11.4c-2-4.5 2.6-6.2 4.1-2.1s-2.6 5.9-4.1 2.1ZM7 6.5c-1.4-5.2 3.7-6 4.2-1.6S8 10.7 7 6.5Zm10 0c1.4-5.2-3.7-6-4.2-1.6S16 10.7 17 6.5ZM22.1 11.4c2-4.5-2.6-6.2-4.1-2.1s2.6 5.9 4.1 2.1Z" />
      </>
    ),
  },
  developer: {
    tone: "indigo",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.6" d="m7.1 7-5 5 5 5m9.8-10 5 5-5 5" />
        <path fill="none" stroke="currentColor" strokeWidth="2.6" d="m14.4 3.7-4.8 16.6" opacity="0.75" />
      </>
    ),
  },
  about: {
    tone: "blue",
    body: (
      <>
        <circle cx="12" cy="5.1" r="2.1" />
        <path fill="none" stroke="currentColor" strokeWidth="3.15" d="M9.7 10H12v9.8m-3.5 0h7" />
      </>
    ),
  },
  status: {
    tone: "blue",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.05" d="M6 4h12q4 0 4 4v8q0 4-4 4H6q-4 0-4-4V8q0-4 4-4Z" />
        <rect x="4.8" y="12.3" width="5.5" height="4.6" rx="1.1" />
        <rect x="12" y="12.3" width="7.2" height="4.6" rx="1.1" opacity="0.65" />
      </>
    ),
  },
  termInfo: {
    tone: "black",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.05" d="M6 4h12q4 0 4 4v8q0 4-4 4H6q-4 0-4-4V8q0-4 4-4Z" />
        <path fill="none" stroke="currentColor" strokeWidth="1.85" d="m6 8.2 2.4 2.3L6 12.8m5.2 0h4.1" />
        <rect x="3" y="15.4" width="18" height="3.6" rx="1" opacity="0.72" />
      </>
    ),
  },
  suggest: {
    tone: "violet",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.9" d="M4 8.4 9.6 14 4 19.6m8.2-1h7.6" />
        <g transform="translate(10 0) scale(.57)"><path d="M12 1C13.9 8.7 15.3 10.1 23 12 15.3 13.9 13.9 15.3 12 23 10.1 15.3 8.7 13.9 1 12 8.7 10.1 10.1 8.7 12 1Z" /></g>
      </>
    ),
  },
  // 设置页内结构
  world: {
    tone: "sky",
    body: (
      <>
        <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="2.1" />
        <path d="M3 9c3.3 1.8 6 1 6.5 3.7l5 2-2.7 4v2.6q-2-1-2.4-5.1l-3.5-1.1Zm11.3-6-3.7 4 2.6 3.2 4.1.9 2 5.4q5.7-8.8-5-13.5Z" opacity="0.88" />
      </>
    ),
  },
  bell: {
    tone: "red",
    body: (
      <>
        <path d="M5.3 10Q5.3 5 10 4q0-2 2-2t2 2q4.7 1 4.7 6 0 3.3 2.1 5.6Q22 17.5 20 17.5H4q-2 0-.8-1.9Q5.3 13.3 5.3 10ZM9 19.3h6q-.3 2.9-3 2.9t-3-2.9Z" />
      </>
    ),
  },
  brain: {
    tone: "violet",
    body: (
      <>
        <path d="M11 5.5a3.2 3.2 0 0 0-6.4.5q-4 2.3-1.7 6-2.5 4.3 2.1 6a3 3 0 0 0 6 .6Z" />
        <path fill="none" stroke="currentColor" strokeWidth="2" d="M10 8h5l3-3M10 12h10m-10 4h5l3 3" opacity="0.74" />
        <circle cx="18" cy="5" r="2.5" />
        <circle cx="20" cy="12" r="2.5" />
        <circle cx="18" cy="19" r="2.5" />
      </>
    ),
  },
  route: {
    tone: "teal",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.45" d="M8 18.2h9a3.1 3.1 0 0 0 0-6.2H7a3.1 3.1 0 0 1 0-6.2h9" />
        <circle cx="5.5" cy="18.2" r="2.7" fill="none" stroke="currentColor" strokeWidth="2.1" />
        <circle cx="18.5" cy="5.8" r="2.7" fill="none" stroke="currentColor" strokeWidth="2.1" />
      </>
    ),
  },
  server: {
    tone: "graphite",
    body: (
      <>
        <path d="M5 3.5h14q3 0 3 3v1.6q0 3-3 3H5q-3 0-3-3V6.5q0-3 3-3Zm3.4 3.8a1.5 1.5 0 1 0-3 0 1.5 1.5 0 1 0 3 0Z" />
        <g transform="translate(0 9.4)"><path d="M5 3.5h14q3 0 3 3v1.6q0 3-3 3H5q-3 0-3-3V6.5q0-3 3-3Zm3.4 3.8a1.5 1.5 0 1 0-3 0 1.5 1.5 0 1 0 3 0Z" opacity="0.77" /></g>
      </>
    ),
  },
  disk: {
    tone: "graphite",
    body: (
      <>
        <path d="M2.4 11.8 5.1 5q.5-1.2 2.3-1.2h9.2q1.8 0 2.3 1.2l2.7 6.8Z" opacity="0.64" />
        <path d="M5 13.2h14q3.5 0 3.5 3.5T19 20.2H5q-3.5 0-3.5-3.5T5 13.2ZM17 15a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 1 0 0-3.4Z" />
      </>
    ),
  },
  stars: {
    tone: "violet",
    body: (
      <>
        <g transform="translate(-.4 4.4) scale(.79)"><path d="M12 1C13.9 8.7 15.3 10.1 23 12 15.3 13.9 13.9 15.3 12 23 10.1 15.3 8.7 13.9 1 12 8.7 10.1 10.1 8.7 12 1Z" /></g>
        <g transform="translate(12 -.1) scale(.48)"><path d="M12 1C13.9 8.7 15.3 10.1 23 12 15.3 13.9 13.9 15.3 12 23 10.1 15.3 8.7 13.9 1 12 8.7 10.1 10.1 8.7 12 1Z" /></g>
        <g transform="translate(15 13.8) scale(.34)"><path d="M12 1C13.9 8.7 15.3 10.1 23 12 15.3 13.9 13.9 15.3 12 23 10.1 15.3 8.7 13.9 1 12 8.7 10.1 10.1 8.7 12 1Z" /></g>
      </>
    ),
  },
  gift: {
    tone: "pink",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2" d="M12 8C.8 8 7.8-4 12 8c4.2-12 11.2 0 0 0Z" />
        <rect x="1.8" y="8" width="9.1" height="4.1" rx="1.1" />
        <rect x="13.1" y="8" width="9.1" height="4.1" rx="1.1" />
        <rect x="3.3" y="13.4" width="7.6" height="7.9" rx="1.3" opacity="0.84" />
        <rect x="13.1" y="13.4" width="7.6" height="7.9" rx="1.3" opacity="0.84" />
      </>
    ),
  },
  bot: {
    tone: "violet",
    body: (
      <>
        <path d="M7 6.5h10q4 0 4 4v6.1q0 4-4 4H7q-4 0-4-4v-6.1q0-4 4-4Zm.2 5.7v2.7a1.55 1.55 0 0 0 3.1 0v-2.7a1.55 1.55 0 0 0-3.1 0Zm6.5 0v2.7a1.55 1.55 0 0 0 3.1 0v-2.7a1.55 1.55 0 0 0-3.1 0Z" />
        <path fill="none" stroke="currentColor" strokeWidth="2.2" d="M12 7V3.5M2 12v3m20-3v3" />
        <circle cx="12" cy="3.5" r="2" />
      </>
    ),
  },
  braces: {
    tone: "indigo",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.6" d="M9 3Q6 3 6 6v3q0 3-3 3 3 0 3 3v3q0 3 3 3M15 3q3 0 3 3v3q0 3 3 3-3 0-3 3v3q0 3-3 3" />
        <circle cx="12" cy="12" r="1.75" />
      </>
    ),
  },
  book: {
    tone: "amber",
    body: (
      <>
        <path d="M1.8 4q5.2-1.5 9.3 1.3v15.3q-4.1-2.8-9.3-1.3Z" />
        <path d="M22.2 4q-5.2-1.5-9.3 1.3v15.3q4.1-2.8 9.3-1.3Z" opacity="0.74" />
      </>
    ),
  },
  cat: {
    tone: "amber",
    body: (
      <>
        <path d="M3 9V3q0-1 1.4-.4l5 3.5q2.6-.6 5.2 0l5-3.5Q21 2 21 3v6q5 12-9 12T3 9Zm6.8 3.6a1.6 1.6 0 1 0-3.2 0 1.6 1.6 0 1 0 3.2 0Zm7.6 0a1.6 1.6 0 1 0-3.2 0 1.6 1.6 0 1 0 3.2 0Zm-7.3 2.6q1.9 4.1 3.8 0Z" />
      </>
    ),
  },
  bug: {
    tone: "red",
    body: (
      <>
        <circle cx="12" cy="6.5" r="4.5" opacity="0.7" />
        <path fill="none" stroke="currentColor" strokeWidth="2.1" d="M3 7l4 3m-5 4h4m-3 6 4-3m14-10-4 3m5 4h-4m3 6-4-3" />
        <path d="M11 21.8C3.4 21.2 3 8 11 7Zm2 0C20.6 21.2 21 8 13 7Z" />
      </>
    ),
  },
  monitor: {
    tone: "blue",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.25" d="M11 17H5q-3 0-3-3V6q0-3 3-3h14q3 0 3 3v4M8 21h4m-1-4v4" />
        <g transform="translate(11.4 10.5) scale(.5)">{settingsMark}</g>
      </>
    ),
  },
  eyeOff: {
    tone: "graphite",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.25" d="M9 5.6q7-1.8 13 6.4l-2.2 2.7M5.1 7.5 2 12q6 8.9 15.3 5.1M9.1 10.4q-1.7 6 5.1 4.5M3.1 3.1l17.8 17.8" />
      </>
    ),
  },
  recent: {
    tone: "sky",
    body: (
      <>
        <path d="M1.6 8V6.6q0-2.9 3-2.9h4.1c1.6 0 2.3 2.6 4 2.6H19q3.4 0 3.4 3.3V14H1.6Z" opacity="0.62" />
        <path d="M1.6 9H16a7.7 7.7 0 0 0-6 11.4H5q-3.4 0-3.4-3.4Z" />
        <circle cx="17" cy="16.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.9" />
        <path fill="none" stroke="currentColor" strokeWidth="1.55" d="M17 14v2.8l1.6.9" />
      </>
    ),
  },
  key: {
    tone: "amber",
    body: (
      <>
        <path d="M3 21v-4l8.3-8.3A6.3 6.3 0 1 1 15 12.5L12.6 15H10v2.6H7.6V21Zm15.4-14a1.9 1.9 0 1 0-3.8 0 1.9 1.9 0 1 0 3.8 0Z" />
      </>
    ),
  },
  volume: {
    tone: "blue",
    body: (
      <>
        <path d="M3 8h3.2l5.1-4.2q1.4-1 1.4 1v14.4q0 2-1.4 1L6.2 16H3q-1.5 0-1.5-1.5v-5Q1.5 8 3 8Z" />
        <path fill="none" stroke="currentColor" strokeWidth="2.1" d="M16.5 9q2.2 3 0 6m3-9q4.5 6 0 12" />
      </>
    ),
  },
  help: {
    tone: "blue",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="3" d="M7.2 8a4.8 4.8 0 1 1 7.2 3.3Q12 12.7 12 14.8" />
        <circle cx="12" cy="19.6" r="1.85" />
      </>
    ),
  },
  data: {
    tone: "indigo",
    body: (
      <>
        <ellipse cx="12" cy="5.4" rx="8.5" ry="3.4" />
        <path d="M3.5 8q8.5 5 17 0v4q-8.5 5.8-17 0Z" opacity="0.84" />
        <path d="M3.5 14q8.5 5 17 0v3.7c0 5-17 5-17 0Z" opacity="0.69" />
      </>
    ),
  },
  wrench: {
    tone: "graphite",
    body: (
      <>
        <path d="M10 9a6.6 6.6 0 0 1 8-7l-4.2 4.2 3.8 3.8 4.3-4.3a6.6 6.6 0 0 1-7.5 8.1L7 21.2a3.2 3.2 0 0 1-4.5-4.5Z" />
      </>
    ),
  },
  shield: {
    tone: "green",
    body: (
      <>
        <path d="M12 1.5q4.7 3 9 3.6V11q0 7-9 11.5Q3 18 3 11V5.1q4.3-.6 9-3.6ZM7 12.9l2.9 2.9q.9.9 1.8 0l5.9-6a1.2 1.2 0 0 0-1.7-1.7l-5.1 5.1-2.1-2A1.2 1.2 0 0 0 7 12.9Z" />
      </>
    ),
  },
  plug: {
    tone: "teal",
    body: (
      <>
        <path fill="none" stroke="currentColor" strokeWidth="2.6" d="M8.3 2.5v6m7.4-6v6M12 15v6" />
        <path d="M4.6 8H19.4v3a7.4 7.4 0 0 1-14.8 0Z" />
        <rect x="3" y="7.4" width="18" height="2.8" rx="1.4" />
      </>
    ),
  },
} as const;

export type SymbolName = keyof typeof symbols;

export function symbolColor(name: SymbolName) {
  return `var(--symbol-${symbols[name].tone})`;
}

interface SymbolProps extends SVGProps<SVGSVGElement> {
  symbol: SymbolName;
  size?: number | string;
  inheritColor?: boolean;
}

export function RefinedSymbol({ symbol, size = 24, inheritColor, style, children, ...props }: SymbolProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
      style={inheritColor ? style : { color: props.color ?? symbolColor(symbol), ...style }}
      data-refined-symbol={symbol}
    >
      {/* 挖空区域透出真实背景；母版中的线条自带笔画宽度，不叠加外层描边。 */}
      <g fill="currentColor" fillRule="evenodd" stroke="none">
        {symbols[symbol].body}
      </g>
      {children}
    </svg>
  );
}

/** 只切换功能图标，经典模式透传原组件的全部属性。 */
export function createStyleIcon(
  name: string,
  Original: ComponentType<LucideProps>,
  symbol: SymbolName,
  mode: "home" | "status" | "toolbar" = "home",
) {
  const Icon = forwardRef<SVGSVGElement, LucideProps>(function StyleIcon(originalProps, ref) {
    const refined = useSettingsStore((state) => state.settingsIconStyle === "refined");
    if (!refined) return <Original ref={ref} {...originalProps} />;
    const { absoluteStrokeWidth: _absolute, ...props } = originalProps;
    return (
      <RefinedSymbol
        {...props}
        ref={ref}
        symbol={symbol}
        inheritColor={mode === "status"}
        data-home-icon={mode === "toolbar" ? undefined : name}
        data-terminal-action-icon={mode === "toolbar" ? name : undefined}
      />
    );
  });
  Icon.displayName = `StyleIcon(${name})`;
  return Icon;
}

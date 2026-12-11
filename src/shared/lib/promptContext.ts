export interface PromptContextPart {
  kind: "system" | "text";
  content: string;
}

const CONTEXT_TAGS = [
  "system-reminder",
  "codex_internal_context",
  "session-context",
  "skills_instructions",
  "permissions instructions",
  "environment_context",
  "collaboration_mode",
] as const;

// 只匹配位于正文开头的完整 AGENTS 包装；单独提及标题或代码引用不构成来源证据。
function agentsInstructionsPrefixLength(content: string): number | null {
  const trimmed = content.trimStart();
  const lineBreak = trimmed.indexOf("\n");
  if (lineBreak < 0) return null;
  const title = trimmed.slice(0, lineBreak).replace(/^#+/, "").trim().toLowerCase();
  if (title !== "agents.md instructions"
    && !(title.startsWith("agents.md instructions for ") && title.slice("agents.md instructions for ".length).trim())) return null;
  const instructions = trimmed.slice(lineBreak + 1).trimStart();
  const open = /^<INSTRUCTIONS>/i.exec(instructions);
  if (!open) return null;
  const close = /<\/INSTRUCTIONS>(?=\s|$)/i.exec(instructions.slice(open[0].length));
  return close ? content.length - instructions.length + open[0].length + close.index + close[0].length : null;
}

// 未闭合的已知上下文标签仍视为注入片段；完整包装只消费到闭合标签，保留后面的真实输入。
function contextPrefixLength(content: string): number | null {
  const agentsEnd = agentsInstructionsPrefixLength(content);
  if (agentsEnd !== null) return agentsEnd;
  const trimmed = content.trimStart();
  const lower = trimmed.toLowerCase();
  const firstLine = lower.split(/\r?\n/, 1)[0]?.replace(/^#+\s*/, "").trim() ?? "";
  if (firstLine.startsWith("base directory for this skill:")
    || firstLine.startsWith("base directory for this skill ")
    || firstLine.startsWith("system prompt")
    || firstLine.startsWith("developer instructions")
    || firstLine === "available skills"
    || firstLine.startsWith("available skills:")
    || lower.startsWith("<workflow-state:")) return content.length;
  if (!lower.startsWith("<")) return null;
  for (const tag of CONTEXT_TAGS) {
    const open = new RegExp(`^<${tag}(?:\\s|>)`, "i");
    if (!open.test(trimmed)) continue;
    const close = new RegExp(`</${tag}>`, "i").exec(trimmed);
    return close ? content.length - trimmed.length + close.index + close[0].length : content.length;
  }
  return null;
}

// 无来源元数据的旧快照与 Hook 只按开头包装拆分；不扫描全文包含关系，以免删除用户对标记的提问。
export function splitPromptContext(content: string): PromptContextPart[] {
  const parts: PromptContextPart[] = [];
  let remaining = content;
  let prefixLength = contextPrefixLength(remaining);
  while (prefixLength !== null && prefixLength > 0) {
    parts.push({ kind: "system", content: remaining.slice(0, prefixLength) });
    remaining = remaining.slice(prefixLength);
    prefixLength = contextPrefixLength(remaining);
  }
  if (remaining.trim()) parts.push({ kind: "text", content: remaining });
  return parts;
}

// 混合消息包含可见正文时不是纯注入内容，调用方仍可从拆分结果取得真实输入。
export function isInjectedPromptContent(content: string): boolean {
  const parts = splitPromptContext(content);
  return parts.length > 0 && parts.every((part) => part.kind === "system");
}

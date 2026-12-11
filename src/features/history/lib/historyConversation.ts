import type {
  HistoryMessage,
  HistoryMessagePart,
  HistoryMessagePartKind,
} from "../../../shared/types/index";
import { splitPromptContext } from "../../../shared/lib/promptContext";
export { isInjectedPromptContent } from "../../../shared/lib/promptContext";

export function normalizeHistoryMessageRole(role: string): "user" | "assistant" | "other" {
  const normalized = role.toLowerCase();
  if (normalized === "user" || normalized.includes("human")) return "user";
  if (normalized === "assistant" || normalized.includes("model") || normalized.includes("llm")) return "assistant";
  return "other";
}

// 旧快照缺少分块时复用上下文包装拆分；保留混合正文和原始消息坐标。
export function fallbackHistoryMessageParts(message: HistoryMessage): HistoryMessagePart[] {
  const role = normalizeHistoryMessageRole(message.role);
  if (role === "user" || role === "assistant") return splitPromptContext(message.content);
  let kind: HistoryMessagePartKind = "unknown";
  if (message.role.toLowerCase().includes("tool")) kind = "tool_result";
  else if (message.role.toLowerCase().includes("system")) kind = "system";
  return [{ kind, content: message.content }];
}

export function effectiveHistoryMessageParts(message: HistoryMessage): HistoryMessagePart[] {
  return message.parts?.length ? message.parts : fallbackHistoryMessageParts(message);
}

export function isConversationVisibleMessage(message: HistoryMessage): boolean {
  const role = normalizeHistoryMessageRole(message.role);
  if (role !== "user" && role !== "assistant") return false;
  return effectiveHistoryMessageParts(message).some(
    (part) => part.kind === "text" && part.content.trim().length > 0,
  );
}

export function conversationText(message: HistoryMessage): string {
  return effectiveHistoryMessageParts(message)
    .filter((part) => part.kind === "text")
    .map((part) => part.content.trim())
    .filter(Boolean)
    .join("\n\n")
    .trim();
}

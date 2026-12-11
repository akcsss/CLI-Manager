import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { build } from "esbuild";

const compiled = await build({
  entryPoints: ["src/features/history/lib/historyConversation.ts"],
  bundle: true, write: false, platform: "node", format: "esm",
});
const { conversationText, effectiveHistoryMessageParts, isInjectedPromptContent } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled.outputFiles[0].text).toString("base64")}`
);

const detailSource = readFileSync(
  new URL("../src/features/history/components/SessionDetailPane.tsx", import.meta.url),
  "utf8",
);
const workspaceSource = readFileSync(
  new URL("../src/features/history/api/HistoryWorkspace.tsx", import.meta.url),
  "utf8",
);
const listSource = readFileSync(
  new URL("../src/features/history/components/HistoryListPane.tsx", import.meta.url),
  "utf8",
);
const storeSource = readFileSync(
  new URL("../src/features/history/store/historyStore.ts", import.meta.url),
  "utf8",
);
const normalizationSource = readFileSync(
  new URL("../src/features/history/lib/historyNormalization.ts", import.meta.url),
  "utf8",
);
const conversationSource = readFileSync(
  new URL("../src/features/history/lib/historyConversation.ts", import.meta.url),
  "utf8",
);

test("conversation is the default view and transcript remains independent", () => {
  assert.match(workspaceSource, /useState<HistoryDetailView>\("conversation"\)/);
  assert.match(workspaceSource, /setDetailView\("conversation"\)/);
  assert.match(detailSource, /id: "conversation", labelKey: "history\.detail\.view\.conversation"/);
  assert.match(detailSource, /id: "transcript", labelKey: "history\.detail\.view\.transcript"/);
  assert.match(detailSource, /detailView === "transcript" && visibleMessageEntries\.length > 0/);
  assert.match(detailSource, /data-index=\{virtualIndex\}/);
  assert.match(detailSource, /virtualIndex=\{virtualRow\.index\}/);
  assert.match(detailSource, /<HistoryMessageCard[\s\S]*?index=\{messageIndex\}[\s\S]*?virtualIndex=\{virtualRow\.index\}/);
});

test("conversation keeps only visible user and assistant text", () => {
  assert.match(detailSource, /effectiveHistoryMessageParts\(message\)/);
  assert.match(conversationSource, /role === "user" \|\| role === "assistant"/);
  assert.match(conversationSource, /if \(role !== "user" && role !== "assistant"\) return false;/);
  assert.match(detailSource, /if \(textParts\.length === 0\) return;/);
  assert.match(detailSource, /isConversationVisibleMessage/);
  assert.match(normalizationSource, /parts: parts\.length > 0 \? parts : undefined/);
});

test("old snapshots share AGENTS wrapper filtering and preserve mixed real text", () => {
  for (const title of ["# AGENTS.md instructions", "# AGENTS.md instructions for F:/项目"]) {
    const context = `${title}\n\n<INSTRUCTIONS>internal rules</INSTRUCTIONS>`;
    assert.equal(isInjectedPromptContent(context), true);
    assert.equal(conversationText({ role: "user", content: context }), "");
    const content = `${context}\n\nActual task`;
    assert.equal(isInjectedPromptContent(content), false);
    assert.equal(conversationText({ role: "user", content }), "Actual task");
    assert.deepEqual(effectiveHistoryMessageParts({ role: "user", content }).map(part => part.kind), ["system", "text"]);
  }
});

test("ordinary questions and fenced marker examples survive snapshot fallback", () => {
  for (const content of [
    "Why does Codex inject # AGENTS.md instructions and <environment_context>?",
    "# AGENTS.md instructions\nWhat does this heading mean?",
    "```text\n# AGENTS.md instructions\n<INSTRUCTIONS>example</INSTRUCTIONS>\n```\nExplain this.",
    "Please explain <environment_context>example</environment_context>.",
  ]) {
    assert.equal(isInjectedPromptContent(content), false);
    assert.equal(conversationText({ role: "user", content }), content);
  }
});

test("normalized text parts retain provenance even when users quote complete context wrappers", () => {
  const content = "# AGENTS.md instructions\n<INSTRUCTIONS>example</INSTRUCTIONS>";
  assert.equal(conversationText({ role: "user", content, parts: [{ kind: "text", content }] }), content);
  assert.equal(conversationText({ role: "user", content, parts: [{ kind: "system", content }] }), "");
});

test("search and cross-view jumps keep the conversation view targetable", () => {
  assert.match(workspaceSource, /message\.parts\?\.some\(\(part\) => matcher\.test\(part\.content\)\)/);
  assert.match(workspaceSource, /const jumpToMessage = async[\s\S]*setDetailView\(targetMessage && isConversationVisibleMessage\(targetMessage\) \? "conversation" : "transcript"\)/);
  assert.match(detailSource, /findConversationRowIndex\(conversationRows, activeMatchIndex\)/);
  assert.match(detailSource, /findConversationRowIndex\(conversationRows, focusedMessageIndex\)/);
});

test("the whole session row opens once while action buttons stop propagation", () => {
  assert.match(listSource, /onClick=\{\(\) => selectionMode[\s\S]*onOpenSession\(row\.item\.sessionKey\)/);
  assert.match(listSource, /className="ui-focus-ring absolute inset-0 rounded-\[inherit\]/);
  assert.match(listSource, /role=\{selectionMode \? "checkbox" : undefined\}/);
  assert.match(listSource, /event\.stopPropagation\(\);[\s\S]*onDeleteSession\(row\.item\)/);
});

test("session detail keeps the last-request-wins guard", () => {
  const openSessionSource = storeSource.slice(
    storeSource.indexOf("openSession: async"),
    storeSource.indexOf("openSearchHit: async"),
  );
  assert.match(openSessionSource, /const requestSeq = \+\+sessionDetailRequestSeq/);
  assert.match(
    openSessionSource,
    /if \(requestSeq === sessionDetailRequestSeq\) \{\s*set\(\{ activeSession: detail \}\);/,
  );
  assert.match(
    openSessionSource,
    /if \(requestSeq === sessionDetailRequestSeq\) set\(\{ loadingSessionDetail: false \}\)/,
  );
});

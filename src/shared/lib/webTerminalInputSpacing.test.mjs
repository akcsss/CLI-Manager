import assert from "node:assert/strict";
import test from "node:test";
import { shouldSpaceTerminalInput } from "./webTerminalInputSpacing.ts";

test("spaces same-session control and bracketed paste boundaries", () => {
  const sequence = ["\x15", "\x0b", "\x1b[200~/model sonnet\x1b[201~", "\r"];
  for (let index = 1; index < sequence.length; index += 1) {
    assert.equal(
      shouldSpaceTerminalInput(
        { sessionId: "s-1", data: sequence[index - 1] },
        { sessionId: "s-1", data: sequence[index] },
      ),
      true,
    );
  }
  assert.equal(
    shouldSpaceTerminalInput(
      { sessionId: "s-1", data: "/model sonnet" },
      { sessionId: "s-1", data: "\r" },
    ),
    true,
  );
});

test("skips spacing for ordinary typing, arrow keys, empty payloads, and distinct sessions", () => {
  assert.equal(shouldSpaceTerminalInput(null, { sessionId: "s-1", data: "a" }), false);
  assert.equal(
    shouldSpaceTerminalInput({ sessionId: "s-1", data: "a" }, { sessionId: "s-1", data: "b" }),
    false,
  );
  assert.equal(
    shouldSpaceTerminalInput({ sessionId: "s-1", data: "\x1b[A" }, { sessionId: "s-1", data: "\x1b[A" }),
    false,
  );
  assert.equal(
    shouldSpaceTerminalInput({ sessionId: "s-1", data: "\x15" }, { sessionId: "s-2", data: "\x0b" }),
    false,
  );
  assert.equal(
    shouldSpaceTerminalInput({ sessionId: "s-1", data: "" }, { sessionId: "s-1", data: "\r" }),
    false,
  );
});

import assert from "node:assert/strict";
import test from "node:test";
import { createWebTerminalFlushScheduler, createWebTerminalInputWriter } from "./webTerminalTiming.ts";

const paste = "\x1b[200~/model sonnet\x1b[201~";

test("control, paste and submit wait only the remaining native interval across batches", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "setInterval"] });
  const calls = [];
  let clock = 0;
  const input = createWebTerminalInputWriter(
    async (data) => calls.push(data),
    async (ms) => { calls.push(ms); clock += ms; },
    () => true,
    () => clock,
  );
  for (const data of ["\x15", "\x0b", paste]) await input(data);
  clock += 15;
  await input("\r");
  clock += 120;
  await input("text");
  await input("\r");
  assert.deepEqual(calls, ["\x15", 50, "\x0b", 50, paste, 35, "\r", "text", 50, "\r"]);
});

test("typing and arrows stay fast; session writers do not share timing state", async () => {
  const writes = [];
  const writer = () => createWebTerminalInputWriter(async (data) => writes.push(data), assert.fail, () => true, () => 1);
  const first = writer(), second = writer();
  for (const data of ["a", "b", "\x1b[A", "\x1b[B"]) await first(data);
  await second("\r");
  assert.deepEqual(writes, ["a", "b", "\x1b[A", "\x1b[B", "\r"]);
});

test("a detached session cannot receive the submit that was waiting for a paste", async () => {
  let current = true;
  const writes = [];
  const input = createWebTerminalInputWriter(
    async (data) => writes.push(data),
    async () => { current = false; },
    () => current,
    () => 0,
  );
  assert.equal(await input(paste), true);
  assert.equal(await input("\r"), false);
  assert.deepEqual(writes, [paste]);
});

test("hide takes over a pending foreground flush and coalesces behind publication without timers", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const page = new EventTarget();
  page.hidden = false;
  let flushes = 0;
  let release;
  const publishing = new Promise((resolve) => { release = resolve; });
  const scheduler = createWebTerminalFlushScheduler(() => flushes++, () => publishing, page);
  scheduler.schedule();
  scheduler.schedule();
  t.mock.timers.tick(15);
  assert.equal(flushes, 0);
  t.mock.timers.tick(1);
  assert.equal(flushes, 1);
  scheduler.schedule();
  page.hidden = true;
  page.dispatchEvent(new Event("visibilitychange"));
  scheduler.schedule();
  await Promise.resolve();
  assert.equal(flushes, 1);
  release();
  await Promise.resolve();
  assert.equal(flushes, 2);
  scheduler.schedule();
  await Promise.resolve();
  assert.equal(flushes, 3);
  page.hidden = false;
  t.mock.timers.tick(1_000);
  assert.equal(flushes, 3);
  scheduler.dispose();
});

test("restart and dispose invalidate hidden callbacks and pending foreground timers", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const page = new EventTarget();
  page.hidden = true;
  let flushes = 0;
  const scheduler = createWebTerminalFlushScheduler(() => flushes++, () => Promise.resolve(), page);
  scheduler.schedule();
  scheduler.reset();
  scheduler.schedule();
  await Promise.resolve();
  assert.equal(flushes, 1);
  scheduler.schedule();
  scheduler.dispose();
  await Promise.resolve();
  assert.equal(flushes, 1);
  page.hidden = false;
  const visible = createWebTerminalFlushScheduler(assert.fail, () => Promise.resolve(), page);
  visible.schedule();
  visible.dispose();
  t.mock.timers.tick(16);
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { startWebBridgePolling } from "./webBridgePolling.ts";

const settle = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };

function fixture(t, overrides = {}) {
  t.mock.timers.enable({ apis: ["setTimeout", "setInterval"] });
  const calls = { status: 0, terminal: 0, operations: 0, connected: 0, errors: 0 };
  const waits = [];
  let online = false;
  const polling = startWebBridgePolling({
    getStatus: async () => { calls.status++; return { connected: online, paired: true }; },
    waitBridgeWork: (seq) => new Promise((resolve, reject) => waits.push({ seq, resolve, reject })),
    syncControlModes: async () => {},
    drainTerminalCommands: async () => { calls.terminal++; },
    drainOperations: async () => { calls.operations++; },
    onConnected: () => { calls.connected++; },
    onError: () => { calls.errors++; },
    ...overrides,
  });
  t.after(() => polling.stop());
  return { calls, polling, waits, setOnline: (value) => { online = value; } };
}

test("native wake drains terminal and operation work with WebView timers frozen", async (t) => {
  const { calls, waits, polling, setOnline } = fixture(t);
  await settle();
  assert.equal(waits.length, 0);
  setOnline(true);
  polling.wake();
  await settle();
  assert.equal(waits.length, 1);
  assert.equal(waits[0].seq, 0);
  waits.shift().resolve({ terminalReady: true, operationSeq: 1 });
  await settle();
  assert.equal(calls.terminal, 1);
  assert.equal(calls.operations, 1);
  assert.equal(waits[0].seq, 1);
  waits.shift().resolve({ terminalReady: false, operationSeq: 1 });
  await settle();
  assert.equal(calls.terminal, 1);
  assert.equal(calls.operations, 1);
  assert.equal(waits.length, 1);
  polling.stop();
  waits.shift().resolve({ terminalReady: true, operationSeq: 2 });
  await settle();
  assert.equal(calls.terminal, 1);
  assert.equal(calls.operations, 1);
  assert.equal(waits.length, 0);
});

test("offline/never configured does not poll operations or terminals", async (t) => {
  const { calls } = fixture(t);
  await settle();
  for (let i = 0; i < 10; i++) { t.mock.timers.tick(3_000); await settle(); }
  assert.equal(calls.status, 11);
  assert.equal(calls.terminal, 0);
  assert.equal(calls.operations, 0);
});

test("failed native waits back off; control and geometry sync do not drain terminal commands", async (t) => {
  let syncs = 0;
  const { calls, polling, waits, setOnline } = fixture(t, { syncControlModes: async () => { syncs++; } });
  await settle();
  setOnline(true);
  polling.wake();
  await settle();
  waits.shift().reject(new Error("socket closed"));
  await settle();
  assert.equal(calls.errors, 1);
  t.mock.timers.tick(999);
  assert.equal(waits.length, 0);
  assert.ok(syncs > 0);
  assert.equal(calls.terminal, 0);
  t.mock.timers.tick(1);
  assert.equal(waits.length, 1);
  waits.shift().reject(new Error("socket closed"));
  await settle();
  polling.stop();
  t.mock.timers.tick(3_000);
  assert.equal(waits.length, 0);
});

test("a slow terminal drain finishes before the next wait, even during a status wake", async (t) => {
  let release;
  const { polling, waits, setOnline } = fixture(t, {
    drainTerminalCommands: () => new Promise((resolve) => { release = resolve; }),
  });
  await settle();
  setOnline(true);
  polling.wake();
  await settle();
  waits.shift().resolve({ terminalReady: true, operationSeq: 0 });
  polling.wake();
  await settle();
  assert.equal(waits.length, 0);
  release();
  await settle();
  assert.equal(waits.length, 1);
});

test("connect, stop service, reconnect ignores a stale wake and republishes workspace", async (t) => {
  const { calls, polling, waits, setOnline } = fixture(t);
  await settle();
  setOnline(true);
  polling.wake();
  await settle();
  waits.shift().resolve({ terminalReady: true, operationSeq: 1 });
  await settle();
  assert.equal(calls.connected, 1);
  assert.ok(calls.terminal > 0 && calls.operations > 0);
  setOnline(false);
  polling.wake();
  await settle();
  const previous = { ...calls };
  t.mock.timers.tick(6_000);
  await settle();
  assert.equal(calls.terminal, previous.terminal);
  assert.equal(calls.operations, previous.operations);
  setOnline(true);
  polling.wake();
  await settle();
  assert.equal(calls.connected, 2);
  assert.equal(waits.length, 1);
  waits.shift().resolve({ terminalReady: true, operationSeq: 2 });
  await settle();
  assert.equal(calls.terminal, previous.terminal);
  assert.equal(waits[0].seq, 0);
  waits.shift().resolve({ terminalReady: true, operationSeq: 0 });
  await settle();
  assert.ok(calls.terminal > previous.terminal);
});

test("slow status and wake bursts do not create overlapping probes; unmount ignores pending result", async (t) => {
  let resolveStatus;
  let count = 0;
  const { polling, calls } = fixture(t, {
    getStatus: () => { count++; return new Promise((resolve) => { resolveStatus = resolve; }); },
  });
  for (let i = 0; i < 100; i++) polling.wake();
  t.mock.timers.tick(60_000);
  assert.equal(count, 1);
  polling.stop();
  resolveStatus({ connected: true, paired: true });
  await settle();
  t.mock.timers.tick(60_000);
  assert.equal(count, 1);
  assert.equal(calls.connected, 0);
  assert.equal(calls.terminal, 0);
});

test("transport errors and unpaired connections stay on slow status probes", async (t) => {
  let fail = true;
  const { calls, polling } = fixture(t, {
    getStatus: async () => {
      if (fail) throw new Error("daemon unavailable");
      return { connected: true, paired: false };
    },
  });
  await settle();
  assert.equal(calls.errors, 1);
  fail = false;
  polling.wake();
  await settle();
  t.mock.timers.tick(3_000);
  await settle();
  assert.equal(calls.terminal, 0);
  assert.equal(calls.operations, 0);
});

test("slow operation does not stall terminal wakes or overlap operation drains", async (t) => {
  let operations = 0;
  let release;
  const { calls, setOnline, polling, waits } = fixture(t, {
    drainOperations: () => { operations++; return new Promise((resolve) => { release = resolve; }); },
  });
  await settle();
  setOnline(true);
  polling.wake();
  await settle();
  for (let i = 0; i < 5; i++) {
    waits.shift().resolve({ terminalReady: true, operationSeq: 1 });
    await settle();
  }
  assert.equal(operations, 1);
  assert.equal(calls.terminal, 5);
  release();
  await settle();
});

test("operation events drain immediately and retain the periodic fallback", async (t) => {
  const { calls, setOnline, polling } = fixture(t);
  await settle();
  setOnline(true);
  polling.wake();
  await settle();
  assert.equal(calls.operations, 0);
  polling.wakeOperations();
  await settle();
  assert.equal(calls.operations, 1);
  t.mock.timers.tick(4_999);
  await settle();
  assert.equal(calls.operations, 1);
  t.mock.timers.tick(1);
  await settle();
  assert.equal(calls.operations, 2);
});

test("operation event received before status is online drains after reconnect", async (t) => {
  const { calls, setOnline, polling } = fixture(t);
  await settle();
  setOnline(true);
  polling.wakeOperations();
  await settle();
  assert.equal(calls.connected, 1);
  assert.equal(calls.operations, 1);
});

test("operation event burst during a drain schedules one non-overlapping follow-up", async (t) => {
  let active = 0;
  let maximumActive = 0;
  const releases = [];
  const { setOnline, polling } = fixture(t, {
    drainOperations: () => {
      active++;
      maximumActive = Math.max(maximumActive, active);
      return new Promise((resolve) => releases.push(() => { active--; resolve(); }));
    },
  });
  await settle();
  setOnline(true);
  polling.wake();
  await settle();
  polling.wakeOperations();
  polling.wakeOperations();
  polling.wakeOperations();
  await settle();
  assert.equal(active, 1);
  releases.shift()();
  await settle();
  assert.equal(active, 1);
  assert.equal(releases.length, 1);
  assert.equal(maximumActive, 1);
  releases.shift()();
  await settle();
});

test("desktop bridge routes operation events to the immediate operation wake-up", () => {
  const bridge = readFileSync(new URL("../../features/terminal/hooks/useWebDeviceBridge.ts", import.meta.url), "utf8");
  assert.match(bridge, /listen\(OPERATION_EVENT, \(\) => polling\.wakeOperations\(\)\)/);
  assert.match(bridge, /listen<WebDeviceStatus>\(STATUS_EVENT, \(\) => polling\.wake\(\)\)/);
});

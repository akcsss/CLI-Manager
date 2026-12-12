import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const compile = source => ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const source = read("../src/features/history/store/historyStore.ts");
const open = source.slice(source.indexOf("openHistory: async (options)"), source.indexOf("closeHistory: (options)"));
const projects = [
  { id: "a", path: "/a" }, { id: "b", path: "/b" }, { id: "c", path: "/b" },
  { id: "remote", environment_type: "ssh", remote_path: "/a" },
];
function harness() {
  const loads = [];
  const state = {
    projectPathFilter: "/a", projectIdFilter: "a", scopedProjectPathFilter: null,
    sessions: ["old"], activeSession: { content: "old" }, activeSessionKey: "old", searchHits: [1],
    sourceFilter: "all", indexStatus: { generation: 1 }, sessionsIndexGeneration: 1,
    loadIndexStatus: async () => {}, loadSessions: async () => loads.push(state.projectIdFilter),
  };
  const pending = Promise.withResolvers();
  let syncCount = 0;
  runInNewContext(compile(`
    let historyOpenRequestSeq = 0, sessionListRequestSeq = 0, sessionDetailRequestSeq = 0, globalSearchRequestSeq = 0;
    Object.assign(state, { ${open} sequence: () => sessionDetailRequestSeq });`), {
    state, get: () => state, set: patch => Object.assign(state, patch),
    useProjectStore: { getState: () => ({ projects, loaded: true }) },
    findHistoryProject: (list, id) => list.find(p => p.id === id),
    resolveHistoryProjectPath: project => project?.remote_path ?? project?.path,
    createPerfMarker: () => () => {}, ensureHistoryIndexListener: async () => {},
    buildSshAgentHistoryContext: () => ({ consumerId: "remote", hostId: "host" }),
    syncRemoteHistoryContext: () => { syncCount++; return pending.promise; },
    invoke: async () => {},
  });
  return { state, loads, pending, syncCount: () => syncCount };
}

test("changing projects invalidates old detail, search and list before any reload", async () => {
  const { state, loads } = harness();
  const first = state.openHistory({ projectId: "b" });
  assert.equal(state.sequence(), 1);
  assert.equal(state.activeSession, null);
  assert.equal(state.activeSessionKey, null);
  assert.equal(state.sessions.length + state.searchHits.length, 0);
  const second = state.openHistory({ projectId: "c" });
  await Promise.all([first, second]);
  assert.equal(state.sequence(), 2, "different projects at the same path are separate selections");
  assert.deepEqual(loads, ["c"]);
});

test("same project keeps cached detail but switching worktree clears it", async () => {
  const { state, loads } = harness();
  await state.openHistory({ projectId: "a" });
  assert.equal(state.activeSessionKey, "old");
  assert.equal(loads.length, 0);
  await state.openHistory({ projectId: "a", scopedProjectPath: "/worktree" });
  assert.equal(state.activeSessionKey, null);
  assert.deepEqual(loads, ["a"]);
});

test("late SSH sync cannot replace a local selection or schedule another remote sync", async () => {
  const { state, loads, pending, syncCount } = harness();
  const remote = state.openHistory({ projectId: "remote" });
  await Promise.resolve();
  assert.equal(syncCount(), 1);
  assert.equal(state.activeSession, null);
  await state.openHistory({ projectId: "a" });
  pending.resolve({ sourceInstanceId: "old-remote", generation: 9 });
  await remote;
  assert.equal(syncCount(), 1);
  assert.equal(state.remoteContext, null);
  assert.equal(state.indexStatus.generation, 1);
  assert.deepEqual(loads, ["a"]);
});

const workspace = read("../src/features/history/api/HistoryWorkspace.tsx");
const launch = workspace.slice(workspace.indexOf("const launchTarget ="), workspace.indexOf("const jumpPrev ="));
function launchHarness({ project = projects[0], kind = "directory", scope = null, remoteContext = null, boundPath } = {}) {
  const groups = [];
  const selection = { isOpen: true, projectIdFilter: project.id, projectPathFilter: project.remote_path || project.path,
    scopedProjectPathFilter: scope };
  const worktrees = [{ project_id: "a", id: "tree", path: "/branch", name: "feature" }];
  const result = { calls: [], paths: [], errors: [] };
  runInNewContext(compile(`${launch}\nresult.start = startInProject;`), {
    result, ...selection, groups, worktrees, remoteContext, historyProjects: [project], creating: false, setCreating: () => {},
    resolveProjectPath: p => boundPath ?? p.path, resolveHistoryProjectPath: p => p.remote_path || p.path,
    useHistoryStore: { getState: () => selection }, useProjectStore: { getState: () => ({ projects: [project], groups }) },
    useWorktreeStore: { getState: () => ({ worktrees }) }, projectWithWorktreeProviderOverrides: p => p,
    invoke: async (_, { path }) => { result.paths.push(path); return kind; },
    resolveProjectStartupCommand: () => "omp", parseProjectEnvVars: () => ({}),
    createSession: async (...args) => result.calls.push(args), closeHistory: () => { selection.isOpen = false; },
    toast: { error: message => result.errors.push(message) }, t: key => key,
  });
  return { result, selection };
}

test("new session targets the worktree, not the parent; title never becomes a command", async () => {
  const { result, selection } = launchHarness({ scope: "/branch" });
  await result.start("notes; echo draft");
  assert.deepEqual(result.calls[0].slice(0, 4), ["a", "/branch", "notes; echo draft", "omp"]);
  assert.equal(result.calls[0][7], "tree");
  assert.equal(selection.isOpen, false);
});

test("missing directories, changed bindings and superseded checks never launch", async () => {
  for (const options of [{ kind: "file" }, { scope: "/deleted" }, { boundPath: "/other" }]) {
    const { result } = launchHarness(options);
    await result.start("");
    assert.equal(result.calls.length, 0);
  }
  const { result, selection } = launchHarness();
  const start = result.start("");
  selection.projectIdFilter = "b";
  await start;
  assert.equal(result.calls.length, 0);
});

test("SSH startup requires the selected host and never probes the local filesystem", async () => {
  const project = { ...projects[3], ssh_host_id: "host" };
  const { result } = launchHarness({ project, remoteContext: { hostId: "host" } });
  await result.start("remote");
  assert.equal(result.calls[0][8], "host");
  assert.equal(result.paths.length, 0);
  const stale = launchHarness({ project, remoteContext: { hostId: "previous" } });
  await stale.result.start("");
  assert.equal(stale.result.calls.length, 0);
});

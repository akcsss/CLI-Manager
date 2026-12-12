import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/shared/lib/cliTools.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const tools = {};
runInNewContext(outputText, { exports: tools, require: () => ({ isDeepSeekTuiTool: () => false }) });

test("only OMP launchers, not arguments, are registered as Oh My Pi", () => {
  for (const command of ["omp", "OMP.cmd --resume abc", '& "C:\\My Tools\\omp.exe"', "~/.local/bin/omp --help"]) {
    assert.equal(tools.resolveCliToolDescriptor(command)?.historySourceId, "omp", command);
  }
  for (const command of ["echo omp", "prompt --tool omp", "not-omp.exe", "omp-other"]) {
    assert.notEqual(tools.resolveCliToolDescriptor(command)?.historySourceId, "omp", command);
  }
  assert.equal(tools.resolveCliToolDescriptor("pi")?.historySourceId, "pi");
});

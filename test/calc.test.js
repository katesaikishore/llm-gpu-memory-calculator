import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { GPUS, USES, formula, gpusNeeded, memoryGb } from "../calc.js";

const cli = fileURLToPath(new URL("../cli.js", import.meta.url));

test("memory for common model sizes", () => {
  const want = {
    qlora: [11, 14, 19, 32, 61], lora: [15, 26, 40, 80, 166], full: [56, 136, 232, 520, 1128],
    serve4: [9, 12, 16, 29, 55], serve8: [10, 16, 23, 45, 90], serve16: [13, 24, 37, 77, 160],
  };
  for (const [use, gb] of Object.entries(want)) assert.deepEqual([3, 8, 14, 32, 70].map((b) => memoryGb(b, use)), gb, use);
});

test("whole results are not rounded up by floating point", () => {
  for (const u of USES) for (let b = 1; b <= 700; b++) {
    const exact = (Math.round(u.perB * 100) * b + u.base * 100) / 100;
    assert.equal(memoryGb(b, u.id), Math.ceil(exact), `${u.id} ${b}B`);
  }
});

test("bad input is refused", () => {
  for (const b of [0, -1, 701, NaN]) assert.throws(() => memoryGb(b, "qlora"), RangeError);
  assert.throws(() => memoryGb(8, "other"), /Unknown use/);
});

test("GPU counts", () => {
  assert.equal(gpusNeeded(80, 80), 1);
  assert.equal(gpusNeeded(81, 80), 2);
  assert.equal(gpusNeeded(200, 80), 4);
  assert.equal(gpusNeeded(641, 80), null);
  assert.deepEqual(GPUS.map((g) => g.memGb), GPUS.map((g) => g.memGb).sort((a, b) => a - b));
});

test("command line", () => {
  assert.match(execFileSync(process.execPath, [cli, "70", "lora"], { encoding: "utf8" }), /^166 GB \(2\.25 × B \+ 8, B = 70\)/);
  assert.equal(spawnSync(process.execPath, [cli, "abc"]).status, 1);
  assert.equal(formula("full"), "16 × B + 8");
});

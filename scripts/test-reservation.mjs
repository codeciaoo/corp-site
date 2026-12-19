// 説明用シミュレーション（src/lib/reservationSim.ts）のローカル検証テスト。
// 失敗例が確実に失敗し、修正後がすべての不変条件を通過することを確かめる。
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = await mkdtemp(join(tmpdir(), "change-sim-test-"));
const outFile = join(outDir, "sim.mjs");

await build({
  entryPoints: [join(root, "src/lib/reservationSim.ts")],
  outfile: outFile,
  bundle: true,
  format: "esm",
  platform: "node",
  logLevel: "silent",
});

const {
  attemptMoveTo03,
  checkConflictInvariant,
  createInitialState,
  moveToDestBAt03,
  resetChange,
} = await import(pathToFileURL(outFile).href);

const results = [];
const run = (label, fn) => {
  try {
    fn();
    results.push({ label, ok: true });
    console.log(`  ✓ ${label}`);
  } catch (err) {
    results.push({ label, ok: false, err });
    console.log(`  ✗ ${label}\n    ${err.message}`);
  }
};

run("初期状態は 枠02・反映先A", () => {
  const s = createInitialState();
  assert.equal(s.phase, "initial");
  assert.equal(s.slot, "02");
  assert.equal(s.target, "destA");
  assert.equal(s.originalPreserved, true);
});

run("修正後ルール: 枠03・反映先Aは競合となり元データを保持する（検証合格）", () => {
  const after = attemptMoveTo03(createInitialState("fixed"), "fixed");
  const check = checkConflictInvariant(after);
  assert.equal(after.phase, "conflict");
  assert.equal(after.originalPreserved, true);
  assert.equal(check.passed, true);
});

run("失敗例ルール: 競合確認前に元データを削除する不具合をテストが検出する（期待どおり不合格判定）", () => {
  const after = attemptMoveTo03(createInitialState("buggy"), "buggy");
  const check = checkConflictInvariant(after);
  assert.equal(after.phase, "conflict");
  assert.equal(after.originalPreserved, false);
  assert.equal(check.passed, false);
});

run("反映先Bでの確定は成功し、枠02が解放されて枠03・反映先Bに反映される", () => {
  const conflict = attemptMoveTo03(createInitialState("fixed"), "fixed");
  const moved = moveToDestBAt03(conflict);
  assert.equal(moved.phase, "moved");
  assert.equal(moved.slot, "03");
  assert.equal(moved.target, "destB");
  assert.equal(moved.originalPreserved, false);
});

run("連打（conflict 後の再試行、moved 後の再試行）で状態が壊れない", () => {
  const c1 = attemptMoveTo03(createInitialState("fixed"), "fixed");
  const c2 = attemptMoveTo03(c1, "fixed");
  assert.deepEqual(c2, c1);
  const m1 = moveToDestBAt03(c2);
  const m2 = attemptMoveTo03(m1, "fixed");
  const m3 = moveToDestBAt03(m2);
  assert.deepEqual(m2, m1);
  assert.deepEqual(m3, m1);
});

run("衝突時の取り消し・反映後の元に戻すで初期状態へ完全復帰する", () => {
  const init = createInitialState("fixed");
  const c = attemptMoveTo03(init, "fixed");
  assert.deepEqual(resetChange("fixed"), init);
  const m = moveToDestBAt03(c);
  assert.deepEqual(resetChange("fixed"), init);
  assert.equal(m.phase, "moved");
});

await rm(outDir, { recursive: true, force: true });
const failed = results.filter(r => !r.ok).length;
console.log(`\n${failed === 0 ? "✓ すべて合格" : `✗ ${failed} 件不合格`}（${results.length} 件）`);
process.exit(failed === 0 ? 0 : 1);

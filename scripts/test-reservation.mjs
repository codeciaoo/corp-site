// 説明用シミュレーション（src/lib/reservationSim.ts）のローカル検証テスト。
// 失敗例が確実に失敗し、修正後がすべての不変条件を通過することを確かめる。
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = await mkdtemp(join(tmpdir(), "reservation-test-"));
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
  attemptMoveTo15,
  checkConflictInvariant,
  createInitialState,
  moveToRoom2At15,
  resetReservation,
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

run("初期状態は 14:00・担当者A・個室1", () => {
  const s = createInitialState();
  assert.equal(s.phase, "initial");
  assert.equal(s.time, "14:00");
  assert.equal(s.room, "room1");
  assert.equal(s.originalPreserved, true);
});

run("修正後ルール: 15時・個室1は衝突となり元予約を保持する（検証合格）", () => {
  const after = attemptMoveTo15(createInitialState("fixed"), "fixed");
  const check = checkConflictInvariant(after);
  assert.equal(after.phase, "conflict");
  assert.equal(after.originalPreserved, true);
  assert.equal(check.passed, true);
});

run("失敗例ルール: 衝突確認前に元予約を削除する不具合をテストが検出する（期待どおり不合格判定）", () => {
  const after = attemptMoveTo15(createInitialState("buggy"), "buggy");
  const check = checkConflictInvariant(after);
  assert.equal(after.phase, "conflict");
  assert.equal(after.originalPreserved, false);
  assert.equal(check.passed, false);
});

run("個室2での変更は成功し、14時の元枠が空いて15時・個室2に確定する", () => {
  const conflict = attemptMoveTo15(createInitialState("fixed"), "fixed");
  const moved = moveToRoom2At15(conflict);
  assert.equal(moved.phase, "moved");
  assert.equal(moved.time, "15:00");
  assert.equal(moved.room, "room2");
  assert.equal(moved.originalPreserved, false);
});

run("連打（conflict 後の再移動試行、moved 後の再移動試行）で状態が壊れない", () => {
  const c1 = attemptMoveTo15(createInitialState("fixed"), "fixed");
  const c2 = attemptMoveTo15(c1, "fixed");
  assert.deepEqual(c2, c1);
  const m1 = moveToRoom2At15(c2);
  const m2 = attemptMoveTo15(m1, "fixed");
  const m3 = moveToRoom2At15(m2);
  assert.deepEqual(m2, m1);
  assert.deepEqual(m3, m1);
});

run("衝突時の取り消し・変更後の元に戻すで初期状態へ完全復帰する", () => {
  const init = createInitialState("fixed");
  const c = attemptMoveTo15(init, "fixed");
  assert.deepEqual(resetReservation("fixed"), init);
  const m = moveToRoom2At15(c);
  assert.deepEqual(resetReservation("fixed"), init);
  assert.equal(m.phase, "moved");
});

await rm(outDir, { recursive: true, force: true });
const failed = results.filter(r => !r.ok).length;
console.log(`\n${failed === 0 ? "✓ すべて合格" : `✗ ${failed} 件不合格`}（${results.length} 件）`);
process.exit(failed === 0 ? 0 : 1);

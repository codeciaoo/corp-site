// 説明用の業務データ変更シミュレーション（架空モデル）。
// 特定の業種に寄せず、どの業務システムにも共通する「入力・業務ルール・反映先データ」の3層で状態遷移を定義する。
// 描画からルール判定を分離し、/ の体験と /approach の断面検証・単体テストで共通利用する。

export type SlotId = "02" | "03";
export type TargetId = "destA" | "destB";
export type SimPhase = "initial" | "conflict" | "moved";
export type RuleMode = "fixed" | "buggy";

export interface ChangeState {
  phase: SimPhase;
  mode: RuleMode;
  /** 現在の記録（確定済みの元データ、または変更後のデータ）の枠 */
  slot: SlotId;
  /** 業務ルールの確認状態（枠03でもルール自体は通過可能） */
  ruleOk: boolean;
  /** 現在の反映先 */
  target: TargetId;
  /** 試行中の変更先（conflict 時に 枠03 / 反映先A を保持する） */
  pendingSlot: SlotId | null;
  pendingTarget: TargetId | null;
  /** 枠02・反映先A の元データが消えずに残っているか */
  originalPreserved: boolean;
  /** 枠03 の反映先Aは先約で使用中、同条件の反映先Bは利用可能 */
  destAOccupiedAt03: boolean;
  destBAvailableAt03: boolean;
  ruleOkAt03: boolean;
  headline: string;
  reason: string;
}

export interface InvariantResult {
  name: string;
  expected: string;
  actual: string;
  passed: boolean;
}

export const createInitialState = (
  mode: RuleMode = "fixed",
): ChangeState => ({
  phase: "initial",
  mode,
  slot: "02",
  ruleOk: true,
  target: "destA",
  pendingSlot: null,
  pendingTarget: null,
  originalPreserved: true,
  destAOccupiedAt03: true,
  destBAvailableAt03: true,
  ruleOkAt03: true,
  headline: "枠02・反映先A（変更前）",
  reason: "枠03は業務ルールの確認を通過しますが、反映先Aは使用中です。",
});

/**
 * 枠02 のデータを 枠03・反映先A へ変更しようとする。
 * - fixed: 競合時に元データを削除せず保持する。
 * - buggy: 競合確認の前に元データを削除してしまう架空の不具合（/approach の失敗例専用）。
 */
export const attemptMoveTo03 = (
  state: ChangeState,
  mode: RuleMode = state.mode,
): ChangeState => {
  if (state.phase === "moved") return state;
  if (!state.destAOccupiedAt03) {
    return {
      ...state,
      mode,
      phase: "moved",
      slot: "03",
      target: "destA",
      pendingSlot: null,
      pendingTarget: null,
      originalPreserved: false,
      headline: "枠03・反映先Aに反映しました",
      reason: "元の枠02が解放され、3層の軸が枠03・反映先Aで揃いました。",
    };
  }

  if (mode === "buggy") {
    return {
      ...state,
      mode,
      phase: "conflict",
      slot: "02",
      target: "destA",
      pendingSlot: "03",
      pendingTarget: "destA",
      originalPreserved: false,
      headline: "枠03の反映先Aは使用中です（不具合再現）",
      reason:
        "競合確認の前に元データを消したため、枠02の記録まで失われています。",
    };
  }

  return {
    ...state,
    mode,
    phase: "conflict",
    slot: "02",
    target: "destA",
    pendingSlot: "03",
    pendingTarget: "destA",
    originalPreserved: true,
    headline: "枠03の反映先Aは使用中です",
    reason: "元の枠02のデータは残しています。同条件の反映先Bは利用できます。",
  };
};

/** 同じ条件の反映先Bで 枠03 への変更を確定する */
export const moveToDestBAt03 = (state: ChangeState): ChangeState => {
  if (!state.ruleOkAt03 || !state.destBAvailableAt03) return state;
  return {
    ...state,
    mode: "fixed",
    phase: "moved",
    slot: "03",
    target: "destB",
    pendingSlot: null,
    pendingTarget: null,
    originalPreserved: false,
    headline: "枠03・反映先Bに反映しました",
    reason: "元の枠02が解放され、3層の軸が枠03・反映先Bで揃いました。",
  };
};

/** 完全に初期状態へ戻す（衝突時の取り消し・変更後の元に戻すの両方で使用） */
export const resetChange = (mode: RuleMode = "fixed"): ChangeState =>
  createInitialState(mode);

/** 競合時に元データが保持されるかの検証ルール */
export const checkConflictInvariant = (
  after: ChangeState,
): InvariantResult => {
  const passed =
    after.phase === "conflict" &&
    after.originalPreserved === true &&
    after.slot === "02" &&
    after.target === "destA";

  return {
    name: "変更先が使用中のとき、元の枠02・反映先Aのデータを保持する",
    expected: "枠02・反映先Aの元データが残る",
    actual: after.originalPreserved
      ? "枠02・反映先Aの元データが残った"
      : "枠02・反映先Aの元データが消えた",
    passed,
  };
};

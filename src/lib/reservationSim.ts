// 説明用の予約変更シミュレーション（架空データ）。
// 描画から状態遷移と業務ルール判定を分離し、/ の体験と /approach の検証例・単体テストで共通利用する。

export type TimeSlot = "14:00" | "15:00";
export type RoomId = "room1" | "room2";
export type SimPhase = "initial" | "conflict" | "moved";
export type RuleMode = "fixed" | "buggy";

export interface ReservationState {
  phase: SimPhase;
  mode: RuleMode;
  /** 現在の予約（確定済みの元予約、または変更後の予約）の開始時刻 */
  time: TimeSlot;
  staff: "A";
  /** 現在の予約の個室 */
  room: RoomId;
  /** 試行中の変更先（conflict 時に 15:00 / room1 を保持する） */
  targetTime: TimeSlot | null;
  targetRoom: RoomId | null;
  /** 14:00・個室1 の元予約が消えずに残っているか */
  originalPreserved: boolean;
  /** 15:00 の担当者Aは常に空き、個室1は別予約あり、個室2は同条件で空き */
  room1OccupiedAt15: boolean;
  room2AvailableAt15: boolean;
  staffAAvailableAt15: boolean;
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
): ReservationState => ({
  phase: "initial",
  mode,
  time: "14:00",
  staff: "A",
  room: "room1",
  targetTime: null,
  targetRoom: null,
  originalPreserved: true,
  room1OccupiedAt15: true,
  room2AvailableAt15: true,
  staffAAvailableAt15: true,
  headline: "14時・担当者A・個室1（変更前）",
  reason: "15時は担当者Aが空いていますが、個室1は別予約で埋まっています。",
});

/**
 * 14:00 の予約を 15:00・個室1 へ移動しようとする。
 * - fixed: 衝突時に元予約を削除せず保持する。
 * - buggy: 衝突確認の前に元予約を削除してしまう架空の不具合（/approach の失敗例専用）。
 */
export const attemptMoveTo15 = (
  state: ReservationState,
  mode: RuleMode = state.mode,
): ReservationState => {
  if (state.phase === "moved") return state;
  const conflictOnRoom1 = state.room1OccupiedAt15;
  if (!conflictOnRoom1) {
    return {
      ...state,
      mode,
      phase: "moved",
      time: "15:00",
      room: "room1",
      targetTime: null,
      targetRoom: null,
      originalPreserved: false,
      headline: "15時・個室1に変更しました",
      reason: "14時の元枠は空き、3層の軸が15時・個室1で揃いました。",
    };
  }

  if (mode === "buggy") {
    return {
      ...state,
      mode,
      phase: "conflict",
      time: "14:00",
      room: "room1",
      targetTime: "15:00",
      targetRoom: "room1",
      originalPreserved: false,
      headline: "15時の個室1は予約済みです（不具合再現）",
      reason:
        "競合確認の前に元予約を消したため、14時の予約枠まで失われています。",
    };
  }

  return {
    ...state,
    mode,
    phase: "conflict",
    time: "14:00",
    room: "room1",
    targetTime: "15:00",
    targetRoom: "room1",
    originalPreserved: true,
    headline: "15時の個室1は予約済みです",
    reason: "14時の元予約は残しています。同じ条件の個室2は空いています。",
  };
};

/** 同じ利用条件の個室2で 15:00 への変更を確定する */
export const moveToRoom2At15 = (state: ReservationState): ReservationState => {
  if (!state.staffAAvailableAt15 || !state.room2AvailableAt15) return state;
  return {
    ...state,
    mode: "fixed",
    phase: "moved",
    time: "15:00",
    room: "room2",
    targetTime: null,
    targetRoom: null,
    originalPreserved: false,
    headline: "15時・個室2に変更しました",
    reason: "14時の元枠が空き、3層の軸が15時・個室2で揃いました。",
  };
};

/** 完全に初期状態へ戻す（衝突時の取り消し・変更後の元に戻すの両方で使用） */
export const resetReservation = (
  mode: RuleMode = "fixed",
): ReservationState => createInitialState(mode);

/** 競合時に元予約が保持されるかの検証ルール */
export const checkConflictInvariant = (
  after: ReservationState,
): InvariantResult => {
  const passed =
    after.phase === "conflict" &&
    after.originalPreserved === true &&
    after.time === "14:00" &&
    after.room === "room1";

  return {
    name: "変更先が予約済みのとき、元の14時・個室1の予約を保持する",
    expected: "14時・個室1の元予約が残る",
    actual: after.originalPreserved
      ? "14時・個室1の元予約が残った"
      : "14時・個室1の元予約が消えた",
    passed,
  };
};

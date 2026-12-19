// 「つくり方」ページの文章（design/CONTENT.md の /approach のとおり）。
// 社名、金額、承認されていない数値は書かない。`|` は「ここで折り返してよい」の印。
import { STEPS } from "./home";

export interface PageSection {
  no: string;
  id: string;
  en: string;
  title: string;
}

export const SECTIONS = {
  lineFill: { no: "01", id: "line-fill", en: "Concept", title: "設計と検証の区分" },
  flow: { no: "02", id: "flow", en: "Flow", title: "5つの工程" },
  ai: {
    no: "03",
    id: "ai",
    en: "AI",
    title: "AIの役割分担",
  },
  judgment: { no: "04", id: "judgment", en: "Principles", title: "開発の判断基準" },
  handOver: { no: "05", id: "hand-over", en: "Hand over", title: "引き継ぎ成果物" },
} satisfies Record<string, PageSection>;

/** 目次の並び。`title` の `|` は折り返してよい位置 */
export const SECTION_LIST: PageSection[] = [
  SECTIONS.lineFill,
  SECTIONS.flow,
  SECTIONS.ai,
  SECTIONS.judgment,
  SECTIONS.handOver,
];

export const HERO = {
  en: "Approach",
  label: "開発手法",
  title: "検証を通したもの|だけを届ける",
  lead: "実装にはAIエージェントを活用していますが、コードを書いただけでは完了にしません。速くなった分を、品質を確かめる仕組みづくりに充てています。",
};

/* ───────── 大きい言い切り（既定は墨の太字。線と塗りは、その意味を持つ言葉にだけ使う） ───────── */

export interface SayRun {
  text: string;
  /** ink: 墨の文字（既定）／hello: 線→塗り（確かめた事実）／goodbye: 塗り→線（まだ確かめていない設計） */
  as?: "ink" | "hello" | "goodbye";
  /** 動き出しの遅れ（ミリ秒） */
  delay?: number;
}

export interface SayPhrase {
  /** 途中で折り返さない 1 句 */
  runs: SayRun[];
  /** この句の前で必ず改行する */
  br?: boolean;
}

/* ───────── 塗りの量 ───────── */

/** 塗りの量（0〜1）を `--b`／`--to` に渡す値にする。範囲の外は丸める */
export const glyphLevel = (ratio: number): number =>
  Math.min(1, Math.max(0, ratio));

/* ───────── 01 設計と検証の区分 ───────── */

export const LINE_FILL_BODY =
  "このサイトでは、まだ検証前の設計を線、動作確認が済んだものを塗りで表しています。設計書を書いただけの状態や、AIがコードを生成した直後はまだ未検証です。5つの工程を通過し、担当者が最終確認して初めて完了とみなします。";

/* ───────── 02 5 つの工程 ───────── */

export interface FlowStep {
  verb: string;
  title: string;
  body: string;
  /** 図のラベル */
  stage: string;
  /** 塗りの量（%） */
  percent: number;
  /** 箇条書き */
  points: string[];
  /** 箇条書きの種類。notes: 「具体的には」／holds: 人が握る 5 つ */
  kind: "notes" | "holds";
}

const FLOW_DETAILS: Pick<FlowStep, "body" | "stage" | "points" | "kind">[] = [
  {
    stage: "設計",
    body: "実装の前に設計書を読み込み、不明点を解消したうえでテスト計画を作成します。途中で仕様が変わったら設計書も同時に更新します。",
    kind: "notes",
    points: [
      "設計書はMarkdownで書き、実装コードとは別に管理します",
      "コードと設計書の変更を同じタイミングで反映します",
      "判断の理由をあとから追える記録に残します",
    ],
  },
  {
    stage: "実装・テスト",
    body: "実装はAIエージェントが担当します。あらかじめ定めたテストが通るところまでを実装工程とし、AIに任せる範囲と人へ確認を取る条件も先に決めておきます。",
    kind: "notes",
    points: [
      "AIへの依頼には、検証可能な完了条件を明記します",
      "大きな作業は工程ごとに分け、ファイルで成果物を受け渡します",
    ],
  },
  {
    stage: "独立検証",
    body: "実装を担当したAIとは会話履歴を共有しない別のAIが、変更内容を判定します。人の注意力だけに頼らず、仕組みとして分離しています。",
    kind: "notes",
    points: [
      "実装役とレビュー役をシステム上で分けます",
      "経緯を知らない視点で、抜け漏れや境界条件を確認します",
    ],
  },
  {
    stage: "自動チェック",
    body: "一度見つかった不具合は、ルールと自動テストに追加します。同じ問題が起きた場合は、自動チェックで変更を止めます。",
    kind: "notes",
    points: [
      "仕様との乖離、データ分離、SQLの書き方などを独自ルールで検査します",
      "失敗したテストや未実行のテストを合格として扱いません",
    ],
  },
  {
    stage: "人の確認",
    body: "次の5領域は、担当者が必ず自分の目で確認して決定します。",
    kind: "holds",
    points: [
      "金額",
      "納品物の最終確認",
      "アーキテクチャの大きな変更",
      "セキュリティ",
      "組織・人員に関わる判断",
    ],
  },
];

/** 工程の名前（動詞と見出し）はトップページと同じ `STEPS` を使う */
export const FLOW_STEPS: FlowStep[] = STEPS.map((step, index) => ({
  verb: step.verb,
  title: step.title,
  percent: (index / (STEPS.length - 1)) * 100,
  ...FLOW_DETAILS[index],
}));

/* ───────── 03 AI に任せること 任せないこと ───────── */

export interface Rule {
  title: string;
  body: string;
}

export const AI_RULES: Rule[] = [
  {
    title: "集計や抽出は|スクリプトに任せる",
    body: "全件抽出・件数集計・帳票出力のような定型処理はプログラムで行い、AIには文章生成や観点の整理など得意な作業を任せます。",
  },
  {
    title: "3段階で|確認する",
    body: "スクリプトが件数と網羅性を、レビュー用の別AIが内容を、担当者が業務への影響をそれぞれ確認します。",
  },
  {
    title: "根拠と確度を|分けて示す",
    body: "AIの判断には根拠と確かさを併記します。判断できないものは無理に結論を出さず「不明」と明示します。",
  },
];

/* ───────── 04 開発の判断基準 ───────── */

export const SIMPLE_BODY =
  "機能を足す前に、本当に必要な要件かどうかを確認します。初期リリースに必須でない場合は、次フェーズや運用回避などの選択肢をご提案します。技術選定も流行ではなく、数年後も保守し続けられるかを基準に決めています。";

export const HONEST_BODY =
  "AIにできることと、人の確認が欠かせない範囲を分けてお伝えします。まだ評価しきれていない点や原因調査中の課題も、隠さず文書に残します。検証段階から、本番移行の計画や切り戻し手順を準備して進めます。";

/* ───────── 05 引き継ぎ成果物 ───────── */

export interface Handover {
  en: string;
  title: string;
  body: string;
}

export const HANDOVER: Handover[] = [
  {
    en: "Design doc",
    title: "設計書",
    body: "Markdownで管理した設計書を、仕様の基準として納品します。",
  },
  {
    en: "Runbook",
    title: "手順書と|引き継ぎ資料",
    body: "別の担当者が同じ手順で運用・保守を続けられるようにまとめます。",
  },
  {
    en: "Video",
    title: "解説動画",
    body: "システムの仕組みや設計判断の経緯を動画で残し、新任メンバーや関係者にも共有できます。",
  },
  {
    en: "Training",
    title: "研修",
    body: "実務と同じ形式の課題で進めます。AIは自由に使えますが、提出コードの中身を自分で説明できることを完了条件としています。",
  },
];

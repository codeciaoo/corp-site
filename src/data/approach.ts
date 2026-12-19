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
  flow: { no: "01", id: "flow", en: "Flow", title: "5つの工程" },
  ai: {
    no: "02",
    id: "ai",
    en: "AI",
    title: "AIの役割分担",
  },
  judgment: { no: "03", id: "judgment", en: "Principles", title: "開発の判断基準" },
  handOver: { no: "04", id: "hand-over", en: "Hand over", title: "引き継ぎ成果物" },
} satisfies Record<string, PageSection>;

/** 目次の並び。`title` の `|` は折り返してよい位置 */
export const SECTION_LIST: PageSection[] = [
  SECTIONS.flow,
  SECTIONS.ai,
  SECTIONS.judgment,
  SECTIONS.handOver,
];

export const HERO = {
  en: "Approach",
  label: "開発手法",
  title: "確かめたもの|だけを届ける",
  lead: "CodeCiaoは、実装にAIエージェントを使います。実装が速くなった分の時間を、品質の確認に使っています。",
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

/* ───────── 01 5 つの工程 ───────── */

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
    body: "実装に入る前に、設計書とテスト計画を作成します。仕様が変わったときは、コードと同時に設計書も更新します。",
    kind: "notes",
    points: [
      "設計書を仕様の基準にします",
      "判断の理由を、あとから確認できる記録に残します",
    ],
  },
  {
    stage: "実装・テスト",
    body: "実装はAIエージェントが担当します。AIに任せる範囲と、担当者に確認を取る条件は、先に決めておきます。",
    kind: "notes",
    points: [
      "AIへの依頼には、完了の条件を書きます",
      "AIの報告だけでは、完了にしません",
    ],
  },
  {
    stage: "独立検証",
    body: "実装を担当したAIとは別のAIが、変更の内容を検証します。書き手と確認役を分けることで、思い込みによる見落としを減らします。",
    kind: "notes",
    points: [
      "確認役のAIには、実装の経緯を渡しません",
      "仕様との食い違いと抜けを確認します",
    ],
  },
  {
    stage: "自動チェック",
    body: "一度見つかった不具合は、自動テストと検査のルールに加えます。同じ問題が起きたときは、自動の検査が変更を止めます。",
    kind: "notes",
    points: [
      "失敗したテストと実行していないテストを、合格として扱いません",
      "修正のあとは、検査をもう一度実行します",
    ],
  },
  {
    stage: "人の確認",
    body: "納品前の最終確認と、次の5つの重要な判断は、担当者が確認して決めます。",
    kind: "holds",
    points: [
      "金額",
      "納品物の最終確認",
      "設計の大きな変更",
      "セキュリティ",
      "人に関わる判断",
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

/* ───────── 02 AI に任せること 任せないこと ───────── */

export interface Rule {
  title: string;
  body: string;
}

export const AI_RULES: Rule[] = [
  {
    title: "得意な作業を|AIに任せる",
    body: "集計と照合のように決まった手順の処理は、プログラムが行います。AIには、文章の作成と観点の整理を任せます。",
  },
  {
    title: "3段階で|確認する",
    body: "プログラムが件数と抜けを、別のAIが内容を、担当者が業務への影響を確認します。",
  },
  {
    title: "根拠と確度を|分けて示す",
    body: "AIの判断には、根拠と確かさをあわせて書きます。判断できないものは、不明と明示します。",
  },
];

/* ───────── 03 開発の判断基準 ───────── */

export const SIMPLE_BODY =
  "CodeCiaoは、機能を足す前に、その要件が本当に必要かを確認します。技術は、数年後も保守を続けられるかを基準に選びます。";

export const HONEST_BODY =
  "CodeCiaoは、AIにできることと、人の確認が必要な範囲を分けてお伝えします。まだ評価できていない点も、隠さずに文書へ残します。";

/* ───────── 04 引き継ぎ成果物 ───────── */

export interface Handover {
  en: string;
  title: string;
  body: string;
}

export const HANDOVER: Handover[] = [
  {
    en: "Design doc",
    title: "設計書",
    body: "仕様の基準になる設計書を納品します。",
  },
  {
    en: "Runbook",
    title: "手順書と|引き継ぎ資料",
    body: "別の担当者が、同じ手順で運用と保守を続けられるようにまとめます。",
  },
  {
    en: "Video",
    title: "解説動画",
    body: "システムの仕組みと設計の経緯を、動画で残します。新しく加わる担当者にも共有できます。",
  },
  {
    en: "Training",
    title: "研修",
    body: "実務と同じ形式の課題で、お客様のチームがAIを使った開発を進められるようにします。",
  },
];

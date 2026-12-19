// トップページの文章。文体は design/BRIEF-company.md の「3. 文体」に従う。
// 社名は書かない。数値は承認済みのものだけ。`|` は「ここで折り返してよい」の印。

export interface BeforeAfter {
  before: string;
  after: string;
  field: string;
  /** この対を詳しく書いているページ */
  href: string;
  /** true なら表示しない（代表の確認待ち。確認が済んだら、この行を消すと元どおりに出る） */
  draft?: boolean;
}

export const BEFORE_AFTER: BeforeAfter[] = [
  {
    before: "紙とExcelの日報",
    after: "オフライン対応の|Webアプリ",
    field: "現場の安全管理",
    href: "/projects/safety-ai",
  },
  {
    before: "改修できない|パッケージ製品",
    after: "自社に合わせて|育てられる基幹SaaS",
    field: "店舗の業務",
    href: "/projects/core-saas",
  },
  {
    before: "手作業のgrepと|Excelの影響調査",
    after: "根拠が残り再現できる|移行支援パイプライン",
    field: "大規模Java移行",
    href: "/projects/java-migration-tools",
  },
  {
    before: "目視のみの|レビュー",
    after: "独立したAIレビューと|自動チェック",
    field: "開発レビューと検証",
    href: "/approach",
  },
];

export interface Service {
  verb: string;
  en: string;
  title: string;
  /** トップでは最初の 1 文だけを出す */
  body: string;
  tags: string[];
  /**
   * 関係するページ。事実で対応するものだけを書く（対応が無ければ書かない）。
   * `/projects/<id>` なら、その実績の題名をリンクの文字にする。それ以外は label を使う
   */
  related?: { href: string; label?: string };
}

export const SERVICES: Service[] = [
  {
    verb: "新規開発",
    en: "Build",
    title: "業務システム・SaaS開発",
    body: "要件定義から設計、実装、運用までを一貫して担当します。WebアプリやiPadアプリ、LINEミニアプリも1つのチームで開発できます。設計書を仕様の基準に置き、実装との食い違いを防ぎます。",
    tags: ["Java / Spring Boot", "TypeScript / React", "Swift", "AWS", "Terraform"],
    related: { href: "/projects/core-saas" },
  },
  {
    verb: "移行・刷新",
    en: "Migrate",
    title: "Java移行・クラウド刷新",
    body: "Java・Jakarta EE・Struts移行の調査やテスト設計から、EC2からECSへの無停止移行まで対応します。影響調査やタグ変換を仕組み化し、根拠の残る形で進めます。",
    tags: ["Java / Jakarta EE", "Struts → JSTL", "EC2 → ECS", "AWS / IaC"],
    related: { href: "/projects/java-migration-tools" },
  },
  {
    verb: "AI活用",
    en: "Embed",
    title: "生成AIの業務組み込み",
    body: "過去事例の検索（RAG）や記入内容のレビューを業務システムに組み込みます。検証段階から本番移行の計画や切り戻し手順まで含めて設計します。",
    tags: ["RAG", "Amazon Bedrock", "pgvector", "評価と試験"],
    related: { href: "/projects/safety-ai" },
  },
  {
    verb: "導入支援",
    en: "Enable",
    title: "AI駆動開発の導入支援",
    body: "AIエージェントを活用した開発プロセスを、お客様のチームに合わせて導入します。閉域環境での構築から、手順書・解説動画・研修まで対応します。",
    tags: ["Claude Code", "スキル / プラグイン", "手順書", "解説動画", "研修"],
    related: {
      href: "/approach#hand-over",
      label: "引き継ぎと運用のための成果物",
    },
  },
];

export interface Step {
  verb: string;
  title: string;
  /** トップページ用の 1 文 */
  summary: string;
  /** つくり方のページ用の詳しい説明 */
  body: string;
}

export const STEPS: Step[] = [
  {
    verb: "設計",
    title: "設計書とテスト計画を先に書く",
    summary: "実装前に設計書を読み込み、テスト計画を先に作成します。",
    body: "実装に入る前に設計書を読み込み、不明点を解消したうえでテスト計画を作成します。仕様変更が出た場合は、コードと同じタイミングで設計書も更新します。",
  },
  {
    verb: "実装",
    title: "AIエージェントが実装する",
    summary: "明確な完了条件のもと、AIが実装とテストを行います。",
    body: "実装はAIエージェントが担当します。定めたテストを通すところまでを実装工程としますが、書いたAIの報告だけで完了にはしません。",
  },
  {
    verb: "独立検証",
    title: "別セッションで検証する",
    summary: "同じ会話履歴を引き継がない別のAIセッションが変更内容を検証します。",
    body: "実装を担当したAIとは同じ会話履歴を共有しない別のAIセッションが、仕様との整合性や境界条件を検証します。第三者監査や別モデルではなく、書き手と確認役を分ける運用です。",
  },
  {
    verb: "自動チェック",
    title: "自動チェックで再発を防ぐ",
    summary: "過去の不具合をルール化し、機械的な検査で変更を止めます。",
    body: "一度見つかった不具合やミスは、テストや静的解析のルールに組み込みます。同じ問題が起きたときは、人の注意力に頼らず機械的な検査で変更を止めます。",
  },
  {
    verb: "人の確認",
    title: "重要な判断は人が下す",
    summary: "納品前の最終確認と重要判断は担当者が行います。",
    body: "金額・納品物の最終確認・アーキテクチャの大きな変更・セキュリティ・組織や人員に関わる判断の5領域は、担当者が確認して決定します。",
  },
];

export interface Figure {
  value: string;
  unit: string;
  label: string;
  /** おおよその数のとき、数字の前に「約」を付ける */
  approx?: boolean;
}

export interface Engagement {
  mark: string;
  title: string;
  contract: string;
  body: string;
  points: string[];
}

export const ENGAGEMENTS: Engagement[] = [
  {
    mark: "A",
    title: "一括開発",
    contract: "請負契約",
    body: "要件や納期が決まっており、確実に納品したい案件に適した契約形態です。",
    points: [
      "成果物と納期を取り決めて契約します",
      "範囲外のご要望は別途お見積もりします",
      "テスト工程も見積内容に明記します",
    ],
  },
  {
    mark: "B",
    title: "チーム伴走",
    contract: "準委任契約（3か月から）",
    body: "開発しながら仕様を固めたい案件や、新規事業の立ち上げに適しています。",
    points: [
      "チームの一員として設計から運用まで伴走します",
      "技術判断とその理由を文書に残します",
      "手順書や解説動画で知識を社内に引き継ぎます",
    ],
  },
];

export const FLOW: { title: string; body: string }[] = [
  {
    title: "ご相談",
    body: "フォームからご連絡ください。必須入力は5項目だけです。",
  },
  {
    title: "ヒアリング",
    body: "オンラインで現在の業務や課題を伺います。その場でお答えできる内容はすぐにご説明します。",
  },
  {
    title: "提案と見積",
    body: "ヒアリング後に、対象範囲と見積もりの提出時期をご案内します。",
  },
  {
    title: "開発開始",
    body: "契約手続きやセキュリティ条件の確認を終えたうえで開始します。",
  },
];

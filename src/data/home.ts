// トップページの文章。文体は design/BRIEF-company.md の「3. 文体」に従う。
// 社名は書かない。数値は承認済みのものだけ。技術の細部は書かず、実績の詳細と技術ノートに任せる。`|` は「ここで折り返してよい」の印。

export interface Strength {
  en: string;
  title: string;
  body: string;
}

export const STRENGTHS: Strength[] = [
  {
    en: "Domain",
    title: "業務を理解して|設計する",
    body: "CodeCiaoは、業務の流れと例外の条件を整理してから設計します。会計、予約、在庫のように、正しさが求められる業務システムを得意としています。",
  },
  {
    en: "Speed",
    title: "AIで速く|開発する",
    body: "実装にはAIエージェントを使います。少人数のチームでも、規模の大きい業務システムの開発に対応できます。",
  },
  {
    en: "Quality",
    title: "確かめてから|届ける",
    body: "AIが書いたコードは、自動テストと別のAIによる検証を通し、最後に担当者が確認します。CodeCiaoは、確認を終えたものだけを納品します。",
  },
  {
    en: "Handover",
    title: "引き継げる形で|残す",
    body: "CodeCiaoは、設計書、手順書、解説動画をあわせて納品します。お客様のチームが、納品後も運用と改修を続けられます。",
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
    body: "要件定義から設計、実装、運用までを一貫して担当します。Webアプリとモバイルアプリも、1つのチームで開発できます。",
    tags: ["要件定義", "設計", "実装", "テスト", "運用"],
    related: { href: "/projects/core-saas" },
  },
  {
    verb: "移行・刷新",
    en: "Migrate",
    title: "既存システムの移行・刷新",
    body: "古くなったシステムとクラウド基盤を、業務を止めずに新しい構成へ移します。影響の調査から、移行の計画、切り替えまで対応します。",
    tags: ["影響調査", "移行計画", "クラウド基盤", "切り替え"],
    related: { href: "/projects/ec2-to-ecs" },
  },
  {
    verb: "AI活用",
    en: "Embed",
    title: "生成AIの業務組み込み",
    body: "社内の情報の検索や、記入内容の確認のような機能を、業務システムに組み込みます。検証から本番への移行までを計画して進めます。",
    tags: ["検索", "レビュー", "検証", "本番移行"],
    related: { href: "/projects/safety-ai" },
  },
  {
    verb: "導入支援",
    en: "Enable",
    title: "AI駆動開発の導入支援",
    body: "AIエージェントを使った開発の進め方を、お客様のチームに合わせて導入します。開発ルールの整備から、手順書、研修まで対応します。",
    tags: ["開発ルール", "手順書", "解説動画", "研修"],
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
    summary: "実装の前に、設計書とテスト計画を作成します。",
    body: "実装に入る前に、設計書とテスト計画を作成します。仕様が変わったときは、コードと同時に設計書も更新します。",
  },
  {
    verb: "実装",
    title: "AIエージェントが実装する",
    summary: "完了の条件を決めたうえで、AIエージェントが実装します。",
    body: "実装はAIエージェントが担当します。決めたテストが通るところまでを実装の工程とし、AIの報告だけでは完了にしません。",
  },
  {
    verb: "独立検証",
    title: "別のAIが検証する",
    summary: "実装の経緯を知らない別のAIが、変更の内容を検証します。",
    body: "実装を担当したAIとは別のAIが、仕様との整合性を検証します。書き手と確認役を分けることで、思い込みによる見落としを減らします。",
  },
  {
    verb: "自動チェック",
    title: "自動チェックで再発を防ぐ",
    summary: "過去の不具合をルールにして、同じ問題を自動の検査で止めます。",
    body: "一度見つかった不具合は、自動テストと検査のルールに加えます。同じ問題が起きたときは、自動の検査が変更を止めます。",
  },
  {
    verb: "人の確認",
    title: "重要な判断は人が下す",
    summary: "納品前の最終確認と重要な判断は、担当者が行います。",
    body: "金額、納品物の最終確認、設計の大きな変更、セキュリティ、人に関わる判断の5つは、担当者が確認して決めます。",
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
    body: "フォームからご連絡ください。要件が固まっていない段階でも構いません。",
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
    body: "契約の手続きとセキュリティ条件の確認を終えてから開始します。",
  },
];

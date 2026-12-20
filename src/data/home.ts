// トップページの文章。文体は design/BRIEF-company.md の「3. 文体」に従う。
// 社名は書かない。数値は承認済みのものだけ。技術の細部は書かず、実績の詳細と技術考察に任せる。`|` は「ここで折り返してよい」の印。

export interface Strength {
  title: string;
  body: string;
}

export const STRENGTHS: Strength[] = [
  {
    title: "業務を理解して|設計する",
    body: "CodeCiaoのエンジニアは、設計の前に業務の流れと例外の条件を整理します。会計、予約、在庫のように、計算と整合性の誤りが許されない業務システムを得意としています。",
  },
  {
    title: "AIで速く|開発する",
    body: "実装の多くは、AIエージェントが担当します。エンジニアは、設計と品質の確認に時間を使います。少人数のチームでも、規模の大きい業務システムを開発できます。",
  },
  {
    title: "検証してから|納品する",
    body: "AIが書いたコードは、自動テストと別のAIによる検証にかけます。そのうえで、エンジニアが内容を確認してから納品します。",
  },
  {
    title: "引き継げる形で|残す",
    body: "設計書、手順書、解説動画を、ソースコードと一緒に納品します。納品後も、お客様のチームが運用と改修を続けられます。",
  },
];

export interface Service {
  verb: string;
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
    title: "業務システム・SaaS開発",
    body: "要件定義から設計、実装、運用までを一貫して担当します。Webアプリとモバイルアプリも、1つのチームで開発できます。",
    tags: ["要件定義", "設計", "実装", "テスト", "運用"],
    related: { href: "/projects/core-saas" },
  },
  {
    verb: "移行・刷新",
    title: "既存システムの移行・刷新",
    body: "古くなったシステムとクラウド基盤を、業務を止めずに新しい構成へ移します。影響の調査から、移行の計画、切り替えまで対応します。",
    tags: ["影響調査", "移行計画", "クラウド基盤", "切り替え"],
    related: { href: "/projects/ec2-to-ecs" },
  },
  {
    verb: "AI活用",
    title: "生成AIの業務組み込み",
    body: "社内文書の検索や、入力内容のチェックといった機能を、業務システムに組み込みます。小さく検証してから、本番への移行までを計画して進めます。",
    tags: ["検索", "レビュー", "検証", "本番移行"],
    related: { href: "/projects/safety-ai" },
  },
  {
    verb: "導入支援",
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
    summary: "過去の不具合をルールにして、同じ問題を自動チェックで止めます。",
    body: "一度見つかった不具合は、自動テストとチェックのルールに加えます。同じ問題が起きたときは、自動チェックが変更を止めます。",
  },
  {
    verb: "人の確認",
    title: "重要な判断は人が下す",
    summary: "納品前の最終確認と重要な判断は、人が行います。",
    body: "金額、納品物の最終確認、設計の大きな変更、セキュリティ、人に関わる判断の5つは、人が確認して決めます。",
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
    body: "要件と納期が決まっている案件に向いています。",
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
    body: "開発しながら仕様を固めたい案件や、新規事業の立ち上げに向いています。",
    points: [
      "お客様のチームに加わり、設計から運用まで担当します",
      "技術判断とその理由を文書に残します",
      "手順書と解説動画で、お客様の社内に知識を引き継ぎます",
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
    body: "オンラインで、現在の業務と課題を伺います。その場で答えられることは、その場でお答えします。",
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

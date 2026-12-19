// 技術ノート（ローカル案）。
// 過去の記事はZennに残し、これからの技術記事は自社サイトで管理・公開する前提の構成。
// 顧客名・内部名称・実コード・未承認数値は書かない。導入済み・証明済みでない事項は断定しない。

export interface StancePoint {
  en: string;
  label: string;
  body: string;
}

export interface EngineeringTheme {
  no: string;
  id: string;
  en: string;
  title: string;
  practice: string;
  perspective: string;
  inquiryTrigger: string;
  linkHref: string;
  linkLabel: string;
}

export interface ArticlePlan {
  no: string;
  title: string;
  audience: string;
  summary: string;
}

export interface ConsultCase {
  en: string;
  title: string;
  body: string;
}

export interface PublishingRule {
  title: string;
  body: string;
}

export const SECTIONS = [
  { no: "01", href: "#stance", en: "Stance", title: "基本姿勢" },
  { no: "02", href: "#themes", en: "Themes", title: "6つの技術テーマ" },
  { no: "03", href: "#articles", en: "Articles", title: "連載予定のテーマ" },
  { no: "04", href: "#consult", en: "Discuss", title: "技術相談のテーマ" },
  { no: "05", href: "#policy", en: "Policy", title: "発信の方針" },
];

export const STANCE_POINTS: StancePoint[] = [
  {
    en: "Code",
    label: "実装",
    body: "生成速度が上がるほど、仕様の曖昧さや不要な抽象化も同じ速さで増えやすくなります。",
  },
  {
    en: "Design",
    label: "設計と境界",
    body: "業務ルール・データ分離・依存方向の境界を先に定め、変更の影響範囲を追える形に保ちます。",
  },
  {
    en: "Verification",
    label: "検証と計測",
    body: "実装したAIの自己申告に頼らず、自動テスト・独立検証・人の判断へ時間を配分します。",
  },
];

export const THEMES: EngineeringTheme[] = [
  {
    no: "01",
    id: "large-scale",
    en: "Large Scale",
    title: "AIで大規模業務システムを開発すると何が起きるか",
    practice:
      "多店舗向け業務基幹SaaS（19ドメイン・約190画面・自動テスト約2.8万件・約1万コミット）を継続支援しています。設計書の同時更新と、不具合の自動チェック化を運用しています。",
    perspective:
      "規模が大きくなるほど、停滞の原因はコード作成より仕様確認・境界維持・回帰検証に現れやすくなります。速度を上げる仕組みと品質を保つ仕組みを同時に設計します。",
    inquiryTrigger:
      "機能追加のたびに既存機能が壊れる現場や、仕様整理が追いつかず開発が止まる現場のご相談に適しています。",
    linkHref: "/projects/core-saas",
    linkLabel: "業務基幹SaaSの実績を読む",
  },
  {
    no: "02",
    id: "ddd-architecture",
    en: "DDD & Architecture",
    title: "AI時代のDDDとアーキテクチャ",
    practice:
      "データ移行処理を期限付きの部品として本体から分離し、依存関係をアーキテクチャテストで検査しています。事業者ごとのデータ分離もアプリ層とDB層の両方で検証します。",
    perspective:
      "良い設計は行数や分割数ではなく、変更を局所化して人や別AIが理解・検証できるかで考えます。凝集・結合や情報隠蔽に加え、業務由来の複雑さと構成が招く複雑さを分けます。一般的な例である部分返品では、返品可能な残数量という不変条件と値引き・端数の配分方針を別々に整理します。",
    inquiryTrigger:
      "結合が強くAIや新規メンバーが安全に改修できない既存システムの再設計をご相談いただけます。",
    linkHref: "/projects/core-saas",
    linkLabel: "移行処理の分離記録を読む",
  },
  {
    no: "03",
    id: "test-suite",
    en: "Test Suite",
    title: "大量の自動テストの設計と管理",
    practice:
      "基幹SaaS案件で約2.8万件の自動テストを運用しています。管理者権限の結合テストクラスを261から1へ減らし、データ移行の結合テスト時間を25分から2分へ短縮しました。",
    perspective:
      "単体のモデル検証だけでなく、要件の独立検証やDBトランザクションと結合テストを組み合わせて確認します。通常の例示テストに加え、広い入力で性質を見る手法も調べています。プロパティベーステストやミューテーションテストの取り入れ方も調査中です。",
    inquiryTrigger:
      "テストが遅くて回らない現場や、本番と同等の権限で検証できていない現場の改善に向いています。",
    linkHref: "/quality",
    linkLabel: "品質保証の仕組みを見る",
  },
  {
    no: "04",
    id: "independent-review",
    en: "Independent Review",
    title: "AIの実装結果の独立検証",
    practice:
      "実装を担当したAIとは会話履歴を共有しない別セッションがテストを再実行します。人がAIの作業を訂正した割合は7月の16.6%から9月には9.3%へ変化しました（会話ログを人が分類した値）。",
    perspective:
      "差し戻し時は操作手順・期待値・実際の結果だけを伝え、推測由来の二次不具合を防ぎます。試した入力を確かめるのがテストです。定義された前提のもとで性質を数学的に証明する形式的検証（Lean）も学んでいます。",
    inquiryTrigger:
      "AIレビューやAI実装を試したものの、確認の手間が増えて品質に不安が残る組織のご相談に適しています。",
    linkHref: "/approach",
    linkLabel: "開発手法を見る",
  },
  {
    no: "05",
    id: "engineering-shift",
    en: "Engineering Shift",
    title: "AI時代のエンジニアリングの変化",
    practice:
      "Java移行支援では読解と判断をAIに任せ、全件集計・ID採番・変換・突合は決定的なスクリプトで固定しました。根拠と確度を分けて残し、人は業務影響を判断します。",
    perspective:
      "実装の手作業が減るにつれ、要件の曖昧さを減らす作業や決定的な検査の設計が中心になります。AIの得意領域と人の確認領域を分け、チーム全体で再現できる進め方に落とし込みます。",
    inquiryTrigger:
      "開発チームへAI駆動開発を定着させたい場合や、AIに任せる範囲と人の確認基準を整理したい場合に役立ちます。",
    linkHref: "/projects/java-migration-tools",
    linkLabel: "Java移行支援の記録を読む",
  },
  {
    no: "06",
    id: "small-team",
    en: "Small Team Scale",
    title: "少人数で大規模案件に対応する方法",
    practice:
      "基幹SaaS案件ではプロジェクトリードと技術統括を担い、顧客定例から設計・CI整備まで同じ担当者が担当します。仕様確認は選択肢と根拠資料で書面化し、全体の停滞を防いでいます。",
    perspective:
      "人数を増やすことで起きやすい引き継ぎと認識ずれを、設計書と自動検査の仕組みで抑えます。上流の論点整理から実装・検証まで一貫して進められる体制の強みと限界を把握して運用します。",
    inquiryTrigger:
      "少人数で基幹システムを立ち上げたい場合や、上流から自律的に動けるパートナーをお探しの方に適しています。",
    linkHref: "/partners",
    linkLabel: "協業のご案内を見る",
  },
];

export const ARTICLE_PLANS: ArticlePlan[] = [
  {
    no: "01",
    title: "大規模業務システムをAIで組むときに停滞する箇所の整理",
    audience: "VPoE / 開発責任者",
    summary: "設計書の同時更新、段階実装、自動検査で整合性を保つための視点。",
  },
  {
    no: "02",
    title: "変更を局所化する設計と不変条件・配分方針の分け方",
    audience: "アーキテクト / テックリード",
    summary: "深いモジュールや情報隠蔽の考え方と、部分返品の一般的な業務例によるモデル整理。",
  },
  {
    no: "03",
    title: "自動テストの増加に伴う実行時間・権限検証・階層設計",
    audience: "QA / バックエンド責任者",
    summary: "261から1への削減や25分から2分への短縮に加え、単体・結合・トランザクション検証の役割分担。",
  },
  {
    no: "04",
    title: "会話履歴を分けたAI検証と事実だけの差し戻し手順",
    audience: "AI駆動開発の導入担当",
    summary: "別セッション再実行と7月16.6%・9月9.3%の記録（会話ログを人が分類した値）。",
  },
  {
    no: "05",
    title: "テストで確認することと形式的検証で証明することの違い",
    audience: "設計・検証に関心のあるエンジニア",
    summary: "例示テスト・プロパティベーステスト・ミューテーションテスト・Leanの役割を学ぶ整理ノート。",
  },
  {
    no: "06",
    title: "決定的スクリプトとAIを分けるレガシー移行の設計",
    audience: "SIer / 刷新プロジェクトPM",
    summary: "Java移行支援における読解・集計・変換・突合の切り分け方。",
  },
];

export const CONSULT_CASES: ConsultCase[] = [
  {
    en: "Architecture",
    title: "既存設計の見直しと境界整理",
    body: "結合が強くAIや新規メンバーが安全に変更できない業務システムについて、依存関係と分割方針を整理します。",
  },
  {
    en: "Test Strategy",
    title: "テスト構成と実行時間の改善",
    body: "本番同等の権限によるデータ分離検証や、遅くなった結合テストの切り分けを設計から見直します。",
  },
  {
    en: "AI Verification",
    title: "AI駆動開発と独立検証の導入",
    body: "設計書基準の進め方、別セッションの独立検証、決定的な自動検査の分担をチームに合わせて整えます。",
  },
  {
    en: "Delivery Model",
    title: "少人数チームでの新規開発・協業",
    body: "課題整理や要件定義の段階から参画し、開発・検証・引き継ぎ資料の作成まで一貫して支援します。",
  },
];

export const PUBLISHING_RULES: PublishingRule[] = [
  {
    title: "実践と学びを分けて書く",
    body: "案件で運用・記録したことと、調査や学習を進めている手法を混同せず丁寧に書き分けます。",
  },
  {
    title: "顧客名と内部名称を出さない",
    body: "顧客や元請けの社名・システム名・内部ツール名は出しません。業種を特定できる表現も公開記事から除外します。",
  },
  {
    title: "確認できる数値だけ載せる",
    body: "対象範囲・測定時期・分類方法を説明できる数値だけを使い、裏付けのない削減率は出しません。",
  },
  {
    title: "実コードの代わりに判断を示す",
    body: "業務固有のソースコードは載せず、別の案件へ再利用できる設計原則と検証手順を説明します。",
  },
];

// 技術ノートの共通メタ定義。
// テーマ一覧や公開予定一覧は廃止し、公開記事のカテゴリーとして統合する。

export interface ArticleCategoryDef {
  id: string;
  label: string;
}

/** 記事一覧フィルターの推奨並び順（公開記事が0件のカテゴリーは表示しない） */
export const ARTICLE_CATEGORY_ORDER: string[] = [
  "AI駆動開発",
  "設計・DDD",
  "設計・SSOT",
  "テスト・検証",
  "移行・刷新",
];

/** 既存記事の category 表記ゆれを統一カテゴリーへ寄せる対応表 */
export const ARTICLE_CATEGORY_MAP: Record<string, string> = {
  設計と検証: "AI駆動開発",
  品質ゲート: "テスト・検証",
  テストと品質: "テスト・検証",
  設計とSSOT: "設計・SSOT",
  設計とDDD: "設計・DDD",
};

export const normalizeArticleCategory = (raw: string): string =>
  ARTICLE_CATEGORY_MAP[raw] ?? raw;

import { getCollection, type CollectionEntry } from "astro:content";

/**
 * 公開する技術記事だけを、公開日の新しい順で返す。
 * frontmatter に `draft: true` がある記事は、一覧・詳細・サイトマップに出さない。
 */
export const getPublishedArticles = async (): Promise<
  CollectionEntry<"articles">[]
> =>
  (await getCollection("articles", ({ data }) => !data.draft)).sort(
    (a, b) => b.data.publishedDate.getTime() - a.data.publishedDate.getTime(),
  );

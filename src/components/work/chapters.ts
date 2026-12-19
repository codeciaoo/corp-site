// 実績の詳細の章（目次の行）。本文（Markdown）の h2 の順。
// 目次は 2 か所に置く（広い画面は本文の左に追従、899px 以下は冒頭の表の直後）ので、計算をここにまとめる。
import type { MarkdownHeading } from "astro";

export interface Chapter {
  slug: string;
  text: string;
}

export const chaptersOf = (headings: MarkdownHeading[]): Chapter[] =>
  headings
    .filter(heading => heading.depth === 2)
    .map(heading => ({ slug: heading.slug, text: heading.text }));

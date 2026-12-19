export interface NavItem {
  label: string;
  href: string;
  en: string;
  external?: boolean;
}

export const SITE_NAME = "CodeCiao";
export const SITE_URL = "https://code-ciao.com";
export const CONTACT_EMAIL = "assistant@codeciao.com";

export const SITE_DESCRIPTION =
  "複雑な業務システムを、AIで速く、確かにつくる開発会社です。新規開発、生成AIの業務組み込み、Java・クラウド移行、AI駆動開発の導入支援に対応しています。";

export const NAV: NavItem[] = [
  { label: "サービス", href: "/services", en: "Services" },
  { label: "開発手法", href: "/approach", en: "Approach" },
  { label: "実績", href: "/projects", en: "Work" },
  { label: "技術ノート", href: "/engineering", en: "Engineering" },
  { label: "協業", href: "/partners", en: "Partners" },
  { label: "会社", href: "/about", en: "About" },
];

export const FOOTER_NAV: NavItem[] = [
  { label: "サービス", href: "/services", en: "Services" },
  { label: "開発手法", href: "/approach", en: "Approach" },
  { label: "品質保証", href: "/quality", en: "Quality" },
  { label: "実績", href: "/projects", en: "Work" },
  { label: "技術ノート", href: "/engineering", en: "Engineering" },
  { label: "協業", href: "/partners", en: "Partners" },
  { label: "会社", href: "/about", en: "About" },
  {
    label: "技術ブログ",
    href: "https://zenn.dev/p/codeciao",
    en: "Blog",
    external: true,
  },
  { label: "お問い合わせ", href: "/contact", en: "Contact" },
  { label: "個人情報保護方針", href: "/privacy-policy", en: "Privacy" },
];

export const COMPANY = {
  name: "CodeCiao株式会社",
  kana: "コードチャオ",
  postalCode: "〒141-0021",
  street: "東京都品川区上大崎3丁目14番34号",
  building: "プラスワン402",
  founded: "2024年2月19日",
  capital: "100万円",
  representative: "代表取締役社長 田原 翼",
};

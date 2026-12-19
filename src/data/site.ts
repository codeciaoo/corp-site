export interface NavItem {
  label: string;
  href: string;
  en: string;
  external?: boolean;
}

export const SITE_NAME = "CodeCiao";
export const SITE_URL = "https://code-ciao.com";
export const CONTACT_EMAIL = "assistant@codeciao.com";
export const CONTACT_DESK_LABEL = "CodeCiao株式会社 相談窓口";

export const SITE_DESCRIPTION =
  "予約・会計・顧客管理などの複雑な業務システム開発と、既存システムの移行・刷新を支援する開発会社です。AIエージェントを活用しながら、設計・自動テスト・人による確認まで一貫して担います。";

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
    label: "技術ブログ（Zenn）",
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

/** 開発体制の共通文言（/partners・/about・/members・トップで同じ値を参照する） */
export const TEAM = {
  sizeLabel: "約15名（業務委託パートナーを含む）",
  coreCountLabel: "約15名の開発体制のうち、中核を担う3名を紹介します。",
  partnerSummary:
    "業務委託パートナーを含め、約15名の開発体制です。案件に応じてチームを編成し、代表の田原が技術面の窓口を務めます。",
  contactWindow: "代表取締役の田原 翼が技術面の窓口を務めます。",
};

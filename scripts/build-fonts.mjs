// サイトで実際に使う文字だけを抜き出した Web フォントを生成する。
// 書体構成（和文の品格と現代的な読みやすさの両立）:
//   - Shippori Mincho（見出し・言い切り。東京築地活版製造所に着想を得た明朝体）
//   - Newsreader Variable（欧文ディスプレイ・イタリック）
//   - Noto Sans JP（本文・UI）
//   - Inter Variable（欧文本文・数字）
//   - Geist Mono Variable（控えめな番号・図版ラベル）
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC_DIR = join(root, "src");
const OUT_DIR = join(root, "src", "assets", "fonts");
const CSS_OUT = join(root, "src", "styles", "fonts.generated.css");
const CSS_REST_OUT = join(root, "src", "styles", "fonts.rest.generated.css");

const TEXT_EXT = new Set([".astro", ".ts", ".md", ".json"]);
const SKIP_DIRS = [];

const CRITICAL_FILES = [
  "src/components/home/Hero.astro",
  "src/components/site/Header.astro",
  "src/data/site.ts",
];
const PAGE_HERO_TAG = /<PageHero\b[\s\S]*?>/g;
const TITLE_ATTR = /\btitle="([^"]*)"/g;
const FX_TEXT_ATTR = /<Fx\b[^>]*\btext="([^"]*)"/g;
const CRITICAL_LINES = [
  { dir: "src/content/projects", pattern: /^(title|status|before|after):.*$/gm },
  { file: "src/data/members.ts", pattern: /^\s*(name|role):.*$/gm },
];

const ASCII =
  " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~";
const LATIN = `${ASCII}\u00A0©·×—–‘’“”…→←↑↓↗⇄`;
const LATIN_RANGE =
  "U+0020-007E, U+00A0-00FF, U+2013-2014, U+2018-201D, U+2026, U+2190-2193, U+2197, U+21C4";

const isAscii = ch => ch <= "\u007f";

async function walk(dir, out = []) {
  if (SKIP_DIRS.includes(dir)) return out;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await walk(path, out);
    else if (TEXT_EXT.has(extname(entry.name)) && !entry.name.includes(".generated.")) {
      out.push(path);
    }
  }
  return out;
}

const nonAscii = text => [...text].filter(ch => !isAscii(ch) && ch !== "\uFEFF");

const stripNoise = text =>
  text
    .replace(/<style\b[\s\S]*?<\/style>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|\s)\/\/.*$/gm, "$1");

async function collect() {
  const all = new Set();
  const critical = new Set();
  const minchoCritical = new Set();
  for (const file of await walk(SRC_DIR)) {
    const text = await readFile(file, "utf8");
    nonAscii(text).forEach(ch => all.add(ch));
    for (const tag of text.match(PAGE_HERO_TAG) ?? []) {
      nonAscii(tag).forEach(ch => critical.add(ch));
      for (const m of tag.matchAll(TITLE_ATTR)) {
        nonAscii(m[1]).forEach(ch => minchoCritical.add(ch));
      }
    }
    for (const m of text.matchAll(FX_TEXT_ATTR)) {
      nonAscii(m[1]).forEach(ch => minchoCritical.add(ch));
    }
  }
  nonAscii("こんにちは新しい仕組みさよならこれまでのやり方まずはから").forEach(ch =>
    minchoCritical.add(ch),
  );
  for (const file of CRITICAL_FILES) {
    nonAscii(stripNoise(await readFile(join(root, file), "utf8"))).forEach(ch =>
      critical.add(ch),
    );
  }
  for (const source of CRITICAL_LINES) {
    const files = source.file
      ? [join(root, source.file)]
      : (await readdir(join(root, source.dir))).map(name => join(root, source.dir, name));
    for (const file of files) {
      const text = await readFile(file, "utf8");
      for (const line of text.match(source.pattern) ?? []) {
        nonAscii(line).forEach(ch => critical.add(ch));
        if (source.dir === "src/content/projects" && line.startsWith("title:")) {
          nonAscii(line).forEach(ch => minchoCritical.add(ch));
        }
      }
    }
  }
  const rest = [...all].filter(ch => !critical.has(ch));
  const minchoRest = [...all].filter(ch => !minchoCritical.has(ch));
  return {
    critical: [...critical].sort(),
    rest: rest.sort(),
    minchoCritical: [...minchoCritical].sort(),
    minchoRest: minchoRest.sort(),
  };
}

function toUnicodeRange(chars) {
  const points = [...new Set(chars.map(ch => ch.codePointAt(0)))].sort((a, b) => a - b);
  const ranges = [];
  let start = points[0];
  let previous = points[0];
  for (const point of points.slice(1)) {
    if (point === previous + 1) {
      previous = point;
      continue;
    }
    ranges.push([start, previous]);
    start = point;
    previous = point;
  }
  ranges.push([start, previous]);
  const hex = value => value.toString(16).toUpperCase();
  return ranges
    .map(([from, to]) => (from === to ? `U+${hex(from)}` : `U+${hex(from)}-${hex(to)}`))
    .join(", ");
}

const { critical, rest, minchoCritical, minchoRest } = await collect();

const JP_FONTS = [
  {
    family: "Noto Sans JP",
    weight: 400,
    file: "@fontsource/noto-sans-jp/files/noto-sans-jp-japanese-400-normal.woff2",
    name: "noto-sans-jp-400",
  },
  {
    family: "Noto Sans JP",
    weight: 700,
    file: "@fontsource/noto-sans-jp/files/noto-sans-jp-japanese-700-normal.woff2",
    name: "noto-sans-jp-700",
  },
  {
    family: "Shippori Mincho",
    weight: 500,
    file: "@fontsource/shippori-mincho/files/shippori-mincho-japanese-500-normal.woff2",
    name: "shippori-mincho-500",
  },
];

const LATIN_FONTS = [
  {
    family: "Inter",
    weight: "400 700",
    style: "normal",
    file: "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
    name: "inter",
    unicodeRange: LATIN_RANGE,
  },
  {
    family: "Newsreader",
    weight: "400 600",
    style: "italic",
    file: "@fontsource-variable/newsreader/files/newsreader-latin-wght-italic.woff2",
    name: "newsreader-italic",
    unicodeRange: LATIN_RANGE,
  },
  {
    family: "Geist Mono",
    weight: "400 500",
    style: "normal",
    file: "@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2",
    name: "geist-mono",
    unicodeRange: LATIN_RANGE,
  },
];

await mkdir(OUT_DIR, { recursive: true });
const written = new Set();
const faces = [];
const restFaces = [];

async function emit({
  family,
  weight,
  style = "normal",
  name,
  source,
  text,
  options = {},
  unicodeRange,
  deferred = false,
}) {
  const subset = await subsetFont(source, text, { targetFormat: "woff2", ...options });
  const fileName = `${name}.woff2`;
  written.add(fileName);
  await writeFile(join(OUT_DIR, fileName), subset);
  (deferred ? restFaces : faces).push(
    [
      "@font-face {",
      `  font-family: "${family}";`,
      `  font-style: ${style};`,
      `  font-weight: ${weight};`,
      "  font-display: swap;",
      `  src: url("../assets/fonts/${fileName}") format("woff2");`,
      unicodeRange ? `  unicode-range: ${unicodeRange};` : null,
      "}",
    ]
      .filter(Boolean)
      .join("\n"),
  );
  console.log(`${name.padEnd(32)} ${(subset.length / 1024).toFixed(1).padStart(7)} KB`);
}

for (const font of JP_FONTS) {
  const source = await readFile(join(root, "node_modules", font.file));
  const isMincho = font.family === "Shippori Mincho";
  const crit = isMincho ? minchoCritical : critical;
  const defer = isMincho ? minchoRest : rest;
  await emit({
    ...font,
    name: `${font.name}-critical`,
    source,
    text: crit.join(""),
    unicodeRange: toUnicodeRange(crit),
  });
  if (defer.length > 0) {
    await emit({
      ...font,
      name: `${font.name}-rest`,
      source,
      text: defer.join(""),
      unicodeRange: toUnicodeRange(defer),
      deferred: true,
    });
  }
}

for (const font of LATIN_FONTS) {
  const [min, max] = String(font.weight).split(" ").map(Number);
  await emit({
    ...font,
    source: await readFile(join(root, "node_modules", font.file)),
    text: LATIN,
    options: { variationAxes: { wght: { min, max } } },
  });
}

for (const file of await readdir(OUT_DIR)) {
  if (!written.has(file)) await rm(join(OUT_DIR, file), { force: true });
}

const banner = "/* scripts/build-fonts.mjs が生成。手で編集しない。 */\n";
await writeFile(CSS_OUT, banner + faces.join("\n\n") + "\n");
await writeFile(CSS_REST_OUT, banner + restFaces.join("\n\n") + "\n");
console.log(`最初の画面 ${critical.length} 字 + それ以外 ${rest.length} 字`);

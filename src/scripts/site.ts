// サイト共通の動き。
// 1. 線と塗りの状態遷移（Fx）
// 2. ロゴ字形のばね物理（CIAO）
// 3. ヘッダー進捗・ダーク/ライト自動切替・メニュー（Focus Trap）
// 4. 設計 / 検証（Blueprint）モード切替
// 5. スポットライト追従・数字カウントアップ・スクロール連動

const doc = document.documentElement;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = <T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document
): T | null => root.querySelector<T>(selector);

const $$ = <T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document
): T[] => Array.from(root.querySelectorAll<T>(selector));

/* ───────── 1. 線と塗りの状態遷移 ───────── */

const parts = (scope: HTMLElement): HTMLElement[] =>
  scope.hasAttribute("data-pre") ? [scope] : $$("[data-pre]", scope);

const arm = (scope: HTMLElement): void => {
  const list = parts(scope);
  list.forEach(part => {
    part.classList.add("no-tr", "is-live");
    part.dataset.state = part.dataset.pre;
  });
  void scope.offsetWidth;
  list.forEach(part => part.classList.remove("no-tr"));
};

const go = (scope: HTMLElement): void => {
  parts(scope).forEach(part => {
    part.classList.add("is-live");
    part.dataset.state = part.dataset.post;
  });
};

const play = (scope: HTMLElement): void => {
  arm(scope);
  go(scope);
};

/* ───────── 2. 字形の線幅を px でそろえる ───────── */

const sizeStrokes = (): void => {
  $$("[data-glyphs]").forEach(group => {
    const glyph = $(".gl", group);
    if (!glyph) return;
    const height = glyph.getBoundingClientRect().height;
    if (!height) return;
    const px = Number(group.dataset.glyphs) * (innerWidth < 768 ? 0.85 : 1);
    group.style.setProperty("--sw", ((px * 200) / height).toFixed(3));
  });
};

/* ───────── 3. ロゴ字形のばね物理 ───────── */

type Mode = "base" | "in" | "out";

interface Letter {
  el: HTMLElement;
  a: number;
  b: number;
  va: number;
  vb: number;
  mode: Mode;
  base: number;
  hold: boolean;
  pending: boolean;
}

const OMEGA = 9.5;
const letters: Letter[] = [];
let running = false;
let lastTime = 0;

const makeLetter = (el: HTMLElement): Letter => ({
  el,
  a: 0,
  b: 0,
  va: 0,
  vb: 0,
  mode: "base",
  base: 0,
  hold: false,
  pending: false,
});

const stepSpring = (
  letter: Letter,
  key: "a" | "b",
  target: number,
  dt: number
): boolean => {
  const velocityKey = key === "a" ? "va" : "vb";
  letter[velocityKey] +=
    (OMEGA * OMEGA * (target - letter[key]) - 2 * OMEGA * letter[velocityKey]) *
    dt;
  letter[key] += letter[velocityKey] * dt;
  if (
    Math.abs(target - letter[key]) < 6e-4 &&
    Math.abs(letter[velocityKey]) < 6e-4
  ) {
    letter[key] = target;
    letter[velocityKey] = 0;
    return false;
  }
  return true;
};

const frame = (time: number): void => {
  const dt = Math.min(0.034, (time - lastTime) / 1000);
  lastTime = time;
  let active = false;
  for (const letter of letters) {
    let targetA = 0;
    let targetB = letter.base;
    if (letter.mode === "in") {
      targetB = 1;
    } else if (letter.mode === "out") {
      targetA = 1;
      targetB = 1;
    }
    const movingA = stepSpring(letter, "a", targetA, dt);
    const movingB = stepSpring(letter, "b", targetB, dt);
    active = active || movingA || movingB;
    if (letter.mode === "in" && !letter.hold && letter.b > 0.985) {
      letter.mode = "out";
      active = true;
    }
    if (letter.mode === "out" && letter.a > 0.985) {
      letter.a = 0;
      letter.b = 0;
      letter.va = 0;
      letter.vb = 0;
      letter.mode = letter.hold || letter.pending ? "in" : "base";
      letter.pending = false;
      active = true;
    }
    letter.el.style.setProperty("--a", letter.a.toFixed(4));
    letter.el.style.setProperty("--b", letter.b.toFixed(4));
  }
  if (active) requestAnimationFrame(frame);
  else running = false;
};

const kick = (): void => {
  if (running) return;
  running = true;
  lastTime = performance.now();
  requestAnimationFrame(frame);
};

const enter = (letter: Letter): void => {
  letter.hold = true;
  if (letter.mode === "out") letter.pending = true;
  else letter.mode = "in";
  kick();
};

const leave = (letter: Letter): void => {
  letter.hold = false;
  kick();
};

const pulse = (letter: Letter): void => {
  if (letter.mode === "base") {
    letter.mode = "in";
    kick();
  } else if (letter.mode === "out") {
    letter.pending = true;
  }
};

const wave = (list: Letter[], gap = 140): void => {
  list.forEach((letter, index) => setTimeout(() => pulse(letter), index * gap));
};

const bindPointer = (list: Letter[]): void => {
  list.forEach(letter => {
    letter.el.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") enter(letter);
    });
    letter.el.addEventListener("pointerleave", event => {
      if (event.pointerType === "mouse") leave(letter);
    });
    letter.el.addEventListener("pointerdown", event => {
      if (event.pointerType !== "mouse") pulse(letter);
    });
  });
};

/* ───────── 4. ヘッダー・進捗・ダーク/ライト自動切替 ───────── */

const progress = $("[data-progress]");
const scrollPctNodes = $$("[data-scroll-pct]");
const hero = $("[data-hero]");
const header = $("[data-header]");
const heroLetters = $$("[data-ciao] .gl").map(makeLetter);
const darkBands = $$(".hero-dark, .ph--dark, .sec--ink, .ft");

const updateHeaderSurface = (): void => {
  if (!header) return;
  const probeY = header.getBoundingClientRect().bottom + 4;
  let onDark = false;
  for (const band of darkBands) {
    const rect = band.getBoundingClientRect();
    if (rect.top <= probeY && rect.bottom >= probeY) {
      onDark = true;
      break;
    }
  }
  header.classList.toggle("is-dark", onDark);
};

let ticking = false;
const onScroll = (): void => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    doc.classList.toggle("is-scrolled", scrollY > innerHeight * 0.72);
    const max = doc.scrollHeight - innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    progress?.style.setProperty("--p", ratio.toFixed(4));
    const pctText = `${(ratio * 100).toFixed(1).padStart(4, "0")}%`;
    scrollPctNodes.forEach(node => {
      node.textContent = pctText;
    });
    updateHeaderSurface();

    if (reducedMotion || !hero || heroLetters.length === 0) return;
    const amount = Math.min(
      1,
      Math.max(0, scrollY / Math.max(1, hero.offsetHeight * 0.58))
    );
    heroLetters.forEach((letter, index) => {
      letter.base = Math.min(1, Math.max(0, (amount - index * 0.12) / 0.5));
    });
    kick();
  });
};

/* ───────── 5. 設計 / 検証（Blueprint）モード切替 ───────── */

const setupBlueprintToggle = (): void => {
  const buttons = $$<HTMLButtonElement>("[data-blueprint-toggle]");
  if (buttons.length === 0) return;

  const sync = (isBp: boolean): void => {
    doc.classList.toggle("is-blueprint", isBp);
    buttons.forEach(btn => {
      btn.setAttribute("aria-pressed", String(isBp));
      const stateNode = $("[data-mode-label]", btn);
      if (stateNode) stateNode.textContent = isBp ? "線 / 設計" : "塗り / 検証";
    });
    $$("[data-mode-badge]").forEach(node => {
      node.textContent = isBp ? "DESIGN / 設計線" : "VERIFIED / 検証済";
    });
    window.dispatchEvent(
      new CustomEvent("codeciao:mode", { detail: { blueprint: isBp } })
    );
  };

  buttons.forEach(btn => {
    btn.addEventListener("click", () => {
      sync(!doc.classList.contains("is-blueprint"));
    });
  });

  // キーボードショートカット: B キー（入力欄以外）
  addEventListener("keydown", event => {
    if (
      event.key.toLowerCase() !== "b" ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey
    ) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target?.closest("input, textarea, select, [contenteditable]")) return;
    sync(!doc.classList.contains("is-blueprint"));
  });
};

/* ───────── 6. モバイルメニュー ───────── */

const setupMenu = (): void => {
  const button = $<HTMLButtonElement>("[data-menu-button]");
  const menu = $("[data-menu]");
  const label = $("[data-menu-label]");
  if (!button || !menu) return;
  const ciao = $("[data-menu-ciao]", menu);
  const behind = $$("main, footer, .skip");

  const setOpen = (open: boolean): void => {
    button.setAttribute("aria-expanded", String(open));
    doc.classList.toggle("menu-open", open);
    if (label) label.textContent = open ? "閉じる" : "メニュー";
    behind.forEach(el => el.toggleAttribute("inert", open));
    if (ciao) {
      ciao.classList.add("is-live");
      ciao.dataset.state = open ? "solid" : "hidden";
    }
  };

  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") !== "true";
    setOpen(open);
    if (open) {
      menu.setAttribute("tabindex", "-1");
      menu.focus({ preventScroll: true });
    }
  });

  menu.addEventListener("click", event => {
    if ((event.target as Element).closest("a")) setOpen(false);
  });

  const logo = $<HTMLElement>(".hd__logo");
  const ring = (): HTMLElement[] =>
    [logo, button, ...$$<HTMLElement>("a[href], button", menu)].filter(
      (el): el is HTMLElement => el !== null && el.offsetParent !== null
    );

  addEventListener("keydown", event => {
    if (!doc.classList.contains("menu-open")) return;
    if (event.key === "Escape") {
      setOpen(false);
      button.focus({ preventScroll: true });
      return;
    }
    if (event.key !== "Tab") return;
    const items = ring();
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    } else if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    }
  });

  matchMedia("(min-width: 900px)").addEventListener("change", event => {
    if (event.matches) setOpen(false);
  });
};

/* ───────── 7. カーソル追従スポットライト ───────── */

const setupSpotlights = (): void => {
  if (reducedMotion || !matchMedia("(hover: hover)").matches) return;
  $$("[data-spotlight]").forEach(card => {
    card.addEventListener(
      "pointermove",
      event => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty(
          "--mx",
          `${(event.clientX - rect.left).toFixed(1)}px`
        );
        card.style.setProperty(
          "--my",
          `${(event.clientY - rect.top).toFixed(1)}px`
        );
      },
      { passive: true }
    );
  });
};

/* ───────── 8. 数字カウントアップ ───────── */

const setupCounters = (): void => {
  if (reducedMotion) return;
  const targets = $$("[data-count]");
  if (targets.length === 0) return;

  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        observer.unobserve(el);
        const end = Number(el.dataset.count ?? "0");
        const decimals = Number(el.dataset.decimals ?? "0");
        const duration = 900;
        const started = performance.now();
        const tick = (now: number): void => {
          const p = Math.min(1, (now - started) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (end * eased).toFixed(decimals);
          if (p < 1) requestAnimationFrame(tick);
          else el.textContent = end.toFixed(decimals);
        };
        requestAnimationFrame(tick);
      }
    },
    { threshold: 0.4 }
  );

  targets.forEach(el => observer.observe(el));
};

/* ───────── 9. 起動 ───────── */

const boot = (): void => {
  document.addEventListener("touchstart", () => {}, { passive: true });
  setupMenu();
  setupBlueprintToggle();
  setupSpotlights();
  setupCounters();
  sizeStrokes();
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });

  let resizeTimer = 0;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      sizeStrokes();
      updateHeaderSurface();
    }, 120);
  });

  const wordmark = $("[data-wordmark]");
  const wordmarkLetters = wordmark
    ? $$(".is-wave", wordmark).map(makeLetter)
    : [];
  letters.push(...heroLetters, ...wordmarkLetters);

  if (reducedMotion) {
    heroLetters.forEach((letter, index) => {
      letter.el.style.setProperty("--b", (index / 3).toFixed(3));
    });
    return;
  }

  bindPointer(heroLetters);
  bindPointer(wordmarkLetters);

  const heroParts = hero ? $$("[data-hero-part]", hero) : [];
  heroParts.forEach(arm);

  const revealObserver = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const enough =
          entry.intersectionRatio >= 0.28 ||
          entry.intersectionRect.height >= innerHeight * 0.24;
        if (!enough) continue;
        revealObserver.unobserve(entry.target);
        go(entry.target as HTMLElement);
      }
    },
    {
      threshold: [0, 0.05, 0.12, 0.28, 0.5],
      rootMargin: "0px 0px -4% 0px",
    }
  );

  const slideObserver = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        slideObserver.unobserve(entry.target);
        entry.target.classList.add("is-in");
      }
    },
    { threshold: 0.12 }
  );

  const reveals = $$("[data-reveal]").filter(
    el => !el.closest("[data-hero-part]")
  );
  reveals.forEach(arm);

  $$("[data-slide-in]").forEach(el => slideObserver.observe(el));

  if (wordmark) {
    const wordmarkObserver = new IntersectionObserver(
      entries => {
        if (!entries[0].isIntersecting) return;
        wordmarkObserver.disconnect();
        setTimeout(() => wave(wordmarkLetters, 130), 200);
      },
      { threshold: 0.45 }
    );
    wordmarkObserver.observe(wordmark);
    wordmark.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") wave(wordmarkLetters, 85);
    });
  }

  $$("[data-hover]").forEach(el => {
    let last = 0;
    const replay = (): void => {
      const now = performance.now();
      if (now - last < 1100) return;
      last = now;
      play(el);
    };
    el.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") replay();
    });
    el.addEventListener("focusin", replay);
  });

  const start = (): void => {
    sizeStrokes();
    updateHeaderSurface();
    doc.classList.add("is-go");
    reveals.forEach(el => revealObserver.observe(el));

    if (!hero) return;
    $$<SVGElement>("[data-ciao] .gl__line").forEach((line, index) => {
      line.style.transition = `stroke-dashoffset 1.2s cubic-bezier(.65,0,.25,1) ${140 + index * 100}ms`;
      line.style.strokeDashoffset = "0";
      line.addEventListener(
        "transitionend",
        () => {
          line.style.strokeDasharray = "none";
        },
        { once: true }
      );
    });
    heroParts.forEach((part, index) => {
      setTimeout(() => go(part), 320 + index * 340);
    });
    setTimeout(() => wave(heroLetters), 920);
    setInterval(() => {
      const idle =
        scrollY < 40 && !document.hidden && !heroLetters.some(l => l.hold);
      if (idle) wave(heroLetters);
    }, 9000);
  };

  const fontsReady = document.fonts?.ready ?? Promise.resolve();
  Promise.race([
    fontsReady,
    new Promise(resolve => setTimeout(resolve, 1100)),
  ]).then(() => requestAnimationFrame(start));
};

boot();

// 静かな等高線・水紋フィールド（Canvas2D、外部ライブラリなし）。
// 枯山水の砂紋や、和紙の上で静かに広がる水紋のように、
// 極めて控えめな鉱物ティールと墨の線が、カーソルや指の動きにやさしく寄り添う。
// prefers-reduced-motion では静止した 1 フレームだけ描く。

interface InkOptions {
  theme?: "light" | "dark";
  lines?: number;
}

export const initInkContours = (
  canvas: HTMLCanvasElement,
  options: InkOptions = {}
): (() => void) => {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return () => {};

  const theme = options.theme ?? "light";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lineCount = options.lines ?? (innerWidth < 768 ? 14 : 22);

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = 0;
  let visible = true;
  let targetX = 0.68;
  let targetY = 0.42;
  let curX = targetX;
  let curY = targetY;
  let scrollP = 0;
  const startTime = performance.now();

  const resize = (): void => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const render = (now: number): void => {
    const t = reduced ? 2.1 : (now - startTime) * 0.00028;
    const blueprint = document.documentElement.classList.contains("is-blueprint");

    curX += (targetX - curX) * (reduced ? 1 : 0.045);
    curY += (targetY - curY) * (reduced ? 1 : 0.045);

    ctx.clearRect(0, 0, width, height);

    const cx = width * curX;
    const cy = height * curY;
    const step = height / (lineCount + 2);
    const segments = innerWidth < 768 ? 48 : 84;

    // 水平に流れる穏やかな等高線（カーソルのそばで静かにたわむ）
    for (let i = 0; i < lineCount; i += 1) {
      const baseY = step * (i + 1.5) - scrollP * 18;
      const ratio = i / Math.max(1, lineCount - 1);
      const isTeal = i % 3 === 0 || blueprint;
      const alpha =
        theme === "light"
          ? isTeal
            ? 0.095 + ratio * 0.06
            : 0.055 + ratio * 0.04
          : isTeal
            ? 0.14 + ratio * 0.06
            : 0.07 + ratio * 0.03;

      ctx.beginPath();
      ctx.lineWidth = isTeal ? 1.05 : 0.75;
      ctx.strokeStyle =
        theme === "light"
          ? isTeal
            ? `rgba(19, 111, 107, ${alpha.toFixed(3)})`
            : `rgba(25, 24, 22, ${alpha.toFixed(3)})`
          : isTeal
            ? `rgba(134, 199, 191, ${alpha.toFixed(3)})`
            : `rgba(242, 237, 227, ${alpha.toFixed(3)})`;

      for (let s = 0; s <= segments; s += 1) {
        const u = s / segments;
        const x = u * width;
        const drift =
          Math.sin(u * Math.PI * 2.1 + t * 2.4 + i * 0.42) * 14 +
          Math.cos(u * Math.PI * 3.8 - t * 1.6 + i * 0.25) * 6;

        const dx = x - cx;
        const dy = baseY - cy;
        const dist = Math.hypot(dx, dy);
        const radius = Math.min(width, height) * 0.32;
        const influence = Math.max(0, 1 - dist / radius);
        const ripple =
          Math.sin(dist * 0.022 - t * 4.2) * influence * influence * 14;
        const push = (dy / Math.max(40, dist)) * influence * influence * 24;

        const y = baseY + drift + ripple + push;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 淡い同心の水紋（カーソル位置を中心に 3 輪だけ、極めて静かに）
    const maxR = Math.min(width, height) * 0.16;
    for (let r = 0; r < 3; r += 1) {
      const rr = ((r + 0.5) / 3) * maxR + Math.sin(t * 2.2 + r) * 5;
      ctx.beginPath();
      ctx.lineWidth = 0.85;
      const a = theme === "light" ? 0.11 - r * 0.028 : 0.14 - r * 0.035;
      ctx.strokeStyle =
        theme === "light"
          ? `rgba(14, 94, 91, ${a.toFixed(3)})`
          : `rgba(134, 199, 191, ${a.toFixed(3)})`;
      ctx.arc(cx, cy, Math.max(12, rr), 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  const loop = (now: number): void => {
    if (!visible || document.hidden || reduced) return;
    render(now);
    rafId = requestAnimationFrame(loop);
  };

  const host = canvas.parentElement ?? canvas;

  const onMove = (event: PointerEvent): void => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = Math.min(0.95, Math.max(0.05, (event.clientX - rect.left) / rect.width));
    targetY = Math.min(0.95, Math.max(0.05, (event.clientY - rect.top) / rect.height));
  };

  const onScroll = (): void => {
    const rect = host.getBoundingClientRect();
    scrollP = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
  };

  const io = new IntersectionObserver(
    entries => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible && !reduced && !rafId) {
        rafId = requestAnimationFrame(loop);
      } else if (!visible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    },
    { threshold: 0.01 }
  );

  const onVisibility = (): void => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!document.hidden && visible && !reduced && !rafId) {
      rafId = requestAnimationFrame(loop);
    }
  };

  const onResize = (): void => {
    resize();
    if (reduced) render(performance.now());
  };

  const onMode = (): void => {
    if (reduced) render(performance.now());
  };

  resize();
  onScroll();
  render(performance.now());

  if (!reduced) {
    host.addEventListener("pointermove", onMove, { passive: true });
    addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("codeciao:mode", onMode);
    io.observe(host);
    rafId = requestAnimationFrame(loop);
  }
  addEventListener("resize", onResize, { passive: true });

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    io.disconnect();
    host.removeEventListener("pointermove", onMove);
    removeEventListener("scroll", onScroll);
    removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("codeciao:mode", onMode);
  };
};

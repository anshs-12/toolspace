import { useEffect, useRef } from 'react';

/** Cell size and gap in CSS pixels: the grid the whole hero is drawn on. */
const CELL = 12;
const GAP = 3;
const PITCH = CELL + GAP;

/** Five steps from "barely there" to full sky, per theme. Index 0 is the empty grid. */
const RAMPS = {
  light: ['rgba(14,165,233,0.045)', '#eaf6fc', '#d9effa', '#c2e5f6', '#a5d8f1', '#86c9ec'],
  // Matte: greyed blues that sit just above the charcoal, never a glow
  dark: ['rgba(95,168,204,0.03)', '#1d2328', '#202b33', '#25343f', '#2c4150', '#3a5567'],
};
/** The odd bright pixel that isn't blue, so the field reads as colourful, not monotone. */
const SPARKS = {
  light: ['#bdeee6', '#d4d9fb', '#fbe7b0', '#f9d3e7'],
  dark: ['#2f4a47', '#363b55', '#4a4430', '#4a3442'],
};

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** A stable pseudo-random number per cell, so sparks stay put instead of flickering. */
const hash = (i: number) => {
  let x = (i ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};

/**
 * The hero background: a grid of square pixels. Slow interference waves raise
 * clusters of sky blue, the pointer leaves a fading trail, and a click sends a
 * ring outward. The middle is kept quiet so the headline stays readable.
 * Decorative only: hidden from assistive tech, paused off screen, and a single
 * still frame when the visitor asks for reduced motion.
 */
export default function PixelField({ theme }: { theme: 'light' | 'dark' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cols = 0;
    let rows = 0;
    let width = 0;
    let height = 0;
    let ox = 0;
    let heat = new Float32Array(0);
    /** How loud each cell may get (quiet behind the headline), and its fixed random number. */
    let mask = new Float32Array(0);
    let rnd = new Float32Array(0);
    /** Distance of each cell from the corner the round wave starts at. */
    let reach = new Float32Array(0);
    /** The colour each cell was last painted, so a frame only touches the cells that changed. */
    let painted: (string | null)[] = [];
    let paintedDark = false;
    const rings: { c: number; r: number; t0: number }[] = [];
    let raf = 0;
    let visible = true;
    let last = 0;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / PITCH) + 1;
      rows = Math.ceil(height / PITCH) + 1;
      heat = new Float32Array(cols * rows);
      mask = new Float32Array(cols * rows);
      rnd = new Float32Array(cols * rows);
      reach = new Float32Array(cols * rows);
      painted = new Array<string | null>(cols * rows).fill(null);
      // Centre the grid so the cut-off pixels at either edge match
      ox = (width - (cols - 1) * PITCH + GAP) / 2 - PITCH / 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          // Quiet ellipse behind the headline, fully alive towards the edges
          const dx = (ox + c * PITCH - width / 2) / (width * 0.36);
          const dy = (r * PITCH - height * 0.46) / (height * 0.42);
          mask[i] = smooth(0.55, 1.35, dx * dx + dy * dy);
          rnd[i] = hash(i);
          reach[i] = Math.hypot(c - cols * 0.8, r - rows * 0.2) * 0.25;
        }
      }
    };

    const draw = (t: number) => {
      const dark = themeRef.current === 'dark';
      const ramp = dark ? RAMPS.dark : RAMPS.light;
      const sparks = dark ? SPARKS.dark : SPARKS.light;
      if (dark !== paintedDark) {
        painted.fill(null);
        paintedDark = dark;
      }
      for (let r = 0; r < rows; r++) {
        const down = Math.sin(r * 0.21 - t * 0.00028);
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          let h = heat[i]!;
          for (const ring of rings) {
            const d = Math.hypot(c - ring.c, r - ring.r);
            const front = (t - ring.t0) * 0.022;
            if (Math.abs(d - front) < 0.9) h = Math.max(h, 0.85 * (1 - front / 40));
          }
          heat[i] = h * 0.93;
          const m = mask[i]!;
          let v = h * (0.4 + 0.6 * m);
          if (m > 0) {
            // Three slow waves and a round one; where they add up, a cluster of colour appears
            const n = Math.sin(c * 0.17 + t * 0.00035) + down + Math.sin((c + r) * 0.09 + t * 0.0002) + 0.6 * Math.sin(reach[i]! - t * 0.0006);
            v = Math.max(v, smooth(1.5, 3.0, n) * m);
          }
          const level = v < 0.12 ? 0 : Math.min(5, 1 + Math.floor(v * 4.6));
          const colour = level >= 4 && rnd[i]! < 0.05 ? sparks[Math.floor(rnd[i]! * 80) % sparks.length]! : ramp[level]!;
          if (painted[i] === colour) continue;
          painted[i] = colour;
          const x = ox + c * PITCH;
          const y = r * PITCH;
          // The empty colour is see-through, so what was there goes first
          ctx.clearRect(x - 1, y - 1, CELL + 2, CELL + 2);
          ctx.fillStyle = colour;
          ctx.fillRect(x, y, CELL, CELL);
        }
      }
      for (let k = rings.length - 1; k >= 0; k--) if ((t - rings[k]!.t0) * 0.022 > 40) rings.splice(k, 1);
    };

    const loop = (t: number) => {
      raf = 0;
      // About 30 frames a second is plenty for drifting pixels
      if (t - last > 32) {
        last = t;
        draw(t);
      }
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (still) return draw(4000);
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    redraw.current = () => draw(still ? 4000 : performance.now());

    const cellAt = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { c: (e.clientX - rect.left - ox) / PITCH, r: (e.clientY - rect.top) / PITCH };
    };
    const onMove = (e: PointerEvent) => {
      const { c, r } = cellAt(e);
      const R = 3.2;
      for (let rr = Math.floor(r - R); rr <= Math.ceil(r + R); rr++) {
        for (let cc = Math.floor(c - R); cc <= Math.ceil(c + R); cc++) {
          if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
          const d = Math.hypot(cc + 0.5 - c, rr + 0.5 - r);
          if (d < R) {
            const i = rr * cols + cc;
            heat[i] = Math.max(heat[i]!, 1 - d / R);
          }
        }
      }
    };
    const onDown = (e: PointerEvent) => {
      const { c, r } = cellAt(e);
      rings.push({ c, r, t0: performance.now() });
      if (rings.length > 4) rings.shift();
    };

    resize();
    draw(still ? 4000 : performance.now());
    // The first frame is there at once; the drifting waits until the page has settled
    let settled = false;
    const settle = window.setTimeout(() => {
      settled = true;
      start();
    }, 1500);
    const ro = new ResizeObserver(() => {
      if (host.clientWidth === Math.round(width) && host.clientHeight === Math.round(height)) return;
      resize();
      draw(still ? 4000 : performance.now());
    });
    ro.observe(host);
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      if (settled) start();
    });
    io.observe(host);
    const onVis = () => (settled ? start() : undefined);
    document.addEventListener('visibilitychange', onVis);
    if (!still) {
      host.addEventListener('pointermove', onMove);
      host.addEventListener('pointerdown', onDown);
    }
    return () => {
      window.clearTimeout(settle);
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerdown', onDown);
    };
  }, []);

  // A still frame has to be redrawn in the new colours when the theme flips
  useEffect(() => redraw.current(), [theme]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />;
}

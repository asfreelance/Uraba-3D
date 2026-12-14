import { useEffect, useRef } from "react";
import { useStore } from "@/lib/store";

const SPACING = 36;
const REACH = 190;

type Ripple = { x: number; y: number; born: number };

/**
 * Full-page animated backdrop: a breathing dot grid that bends away from the cursor,
 * drifting green glows (one follows the pointer) and ripples on every click or tap.
 */
export function InteractiveBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { theme } = useStore();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dark = theme === "dark";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dot = dark ? "236,238,220" : "24,25,18";
    const lime = dark ? "196,247,63" : "92,140,10";
    const pointer = { x: -9999, y: -9999 };
    const glow = { x: window.innerWidth * 0.7, y: window.innerHeight * 0.3 };
    let ripples: Ripple[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const orb = (x: number, y: number, r: number, alpha: number) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${lime},${alpha})`);
      g.addColorStop(1, `rgba(${lime},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };

    const draw = (now: number) => {
      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);

      // Drifting glows
      const strength = dark ? 0.13 : 0.16;
      orb(
        w * (0.2 + 0.12 * Math.sin(t * 0.21)),
        h * (0.3 + 0.18 * Math.cos(t * 0.17)),
        Math.max(w, h) * 0.34,
        strength,
      );
      orb(
        w * (0.85 + 0.1 * Math.cos(t * 0.13)),
        h * (0.75 + 0.15 * Math.sin(t * 0.19)),
        Math.max(w, h) * 0.3,
        strength * 0.8,
      );
      if (pointer.x > -999) {
        glow.x += (pointer.x - glow.x) * 0.06;
        glow.y += (pointer.y - glow.y) * 0.06;
      }
      orb(glow.x, glow.y, 260, dark ? 0.16 : 0.2);

      ripples = ripples.filter((r) => now - r.born < 1600);

      // Dot grid
      for (let gy = SPACING / 2; gy < h + SPACING; gy += SPACING) {
        for (let gx = SPACING / 2; gx < w + SPACING; gx += SPACING) {
          const wave = Math.sin(t * 0.9 + gx * 0.012 + gy * 0.017);
          let x = gx + wave * 3;
          let y = gy + Math.cos(t * 0.7 + gx * 0.015) * 3;
          let heat = 0;

          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < REACH) {
            const f = 1 - dist / REACH;
            heat = f;
            x += (dx / (dist || 1)) * f * 16;
            y += (dy / (dist || 1)) * f * 16;
          }
          for (const r of ripples) {
            const age = (now - r.born) / 1600;
            const ring = Math.abs(Math.hypot(gx - r.x, gy - r.y) - age * 520);
            if (ring < 46) heat = Math.max(heat, (1 - ring / 46) * (1 - age));
          }

          if (heat > 0.02) {
            ctx.fillStyle = `rgba(${lime},${0.25 + heat * 0.75})`;
            ctx.beginPath();
            ctx.arc(x, y, 1.2 + heat * 2.6, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(${dot},${0.1 + (wave + 1) * 0.05})`;
            ctx.fillRect(x - 0.9, y - 0.9, 1.8, 1.8);
          }
        }
      }

      // Threads from the cursor to the nearest grid points
      if (pointer.x > -999) {
        ctx.lineWidth = 1;
        const cx = Math.round(pointer.x / SPACING) * SPACING + SPACING / 2;
        const cy = Math.round(pointer.y / SPACING) * SPACING + SPACING / 2;
        for (let i = -2; i <= 2; i++) {
          for (let j = -2; j <= 2; j++) {
            const px = cx + i * SPACING - SPACING;
            const py = cy + j * SPACING - SPACING;
            const d = Math.hypot(px - pointer.x, py - pointer.y);
            if (d > 110) continue;
            ctx.strokeStyle = `rgba(${lime},${(1 - d / 110) * 0.35})`;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(px, py);
            ctx.stroke();
          }
        }
      }

      if (!reduced) raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -9999;
    };
    const onDown = (e: PointerEvent) => {
      if (!reduced) ripples.push({ x: e.clientX, y: e.clientY, born: performance.now() });
    };
    const onResize = () => {
      resize();
      if (reduced) draw(0);
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", onResize);
    if (!reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [theme]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      data-testid="fondo-animado"
      className="pointer-events-none fixed inset-0 z-0 size-full"
    />
  );
}

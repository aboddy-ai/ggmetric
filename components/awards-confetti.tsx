"use client";

import { useEffect } from "react";

const STORAGE_KEY = "ggmetric-awards-confetti";

/**
 * One burst on the first visit in this browser. The flag is written when the
 * burst starts, so a later load does not fire again. A short delay lets React
 * Strict Mode's setup/cleanup pass settle before anything is stored.
 */
export function AwardsConfetti() {
  useEffect(() => {
    let cancelled = false;
    let raf = 0;
    let canvas: HTMLCanvasElement | null = null;

    const timer = window.setTimeout(() => {
      if (cancelled) return;
      try {
        if (window.localStorage.getItem(STORAGE_KEY)) return;
        window.localStorage.setItem(STORAGE_KEY, "1");
      } catch {
        return;
      }

      canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:70";
      document.body.appendChild(canvas);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        canvas.remove();
        canvas = null;
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      const colors = ["#107c10", "#5ee08a", "#ffffff", "#b6e34a", "#0b5a0b"];
      const pieces = Array.from({ length: 110 }, () => ({
        x: Math.random() * canvas!.width,
        y: -Math.random() * canvas!.height * 0.55,
        w: (5 + Math.random() * 7) * dpr,
        h: (8 + Math.random() * 12) * dpr,
        vy: (2.4 + Math.random() * 3.2) * dpr,
        vx: (Math.random() - 0.5) * 1.8 * dpr,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.22,
        color: colors[Math.floor(Math.random() * colors.length)]!,
      }));

      let frame = 0;
      const tick = () => {
        if (!canvas || !ctx) return;
        frame += 1;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let alive = false;
        for (const piece of pieces) {
          piece.x += piece.vx;
          piece.y += piece.vy;
          piece.rot += piece.vr;
          piece.vy += 0.045 * dpr;
          if (piece.y < canvas.height + 30) alive = true;
          ctx.save();
          ctx.translate(piece.x, piece.y);
          ctx.rotate(piece.rot);
          ctx.fillStyle = piece.color;
          ctx.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h);
          ctx.restore();
        }
        if (alive && frame < 240) raf = window.requestAnimationFrame(tick);
        else {
          canvas.remove();
          canvas = null;
        }
      };
      raf = window.requestAnimationFrame(tick);
    }, 40);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.cancelAnimationFrame(raf);
      canvas?.remove();
    };
  }, []);

  return null;
}

import { useEffect, useRef } from 'react';

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  driftPhase: number;
  opacity: number;
  isStar: boolean;
}

/**
 * Quiet, airy ambient snowfall & soft twinkling stars in the background sky.
 * Strictly visual, pointer-events-none, honors prefers-reduced-motion.
 */
export function AmbientSnow() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = Math.min(54, Math.max(28, Math.floor((width * height) / 26000)));
    const flakes: Flake[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: i % 5 === 0 ? 1.8 + Math.random() * 1.4 : 1.1 + Math.random() * 2.2,
      vy: 0.25 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.25,
      driftPhase: Math.random() * Math.PI * 2,
      opacity: 0.35 + Math.random() * 0.5,
      isStar: i % 6 === 0,
    }));

    let rafId = 0;
    let time = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      time += 0.014;

      for (const f of flakes) {
        if (!prefersReduced) {
          f.y += f.vy;
          f.x += f.vx + Math.sin(time + f.driftPhase) * 0.22;
          if (f.y > height + 8) {
            f.y = -8;
            f.x = Math.random() * width;
          }
          if (f.x > width + 8) f.x = -8;
          if (f.x < -8) f.x = width + 8;
        }

        if (f.isStar) {
          const twinkle = prefersReduced
            ? f.opacity
            : f.opacity * (0.45 + 0.55 * Math.abs(Math.sin(time * 1.4 + f.driftPhase)));
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.fillStyle = `rgba(222, 184, 96, ${twinkle * 0.72})`;
          ctx.beginPath();
          const s = f.r * 2.2;
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(0, 0, s, 0);
          ctx.quadraticCurveTo(0, 0, 0, s);
          ctx.quadraticCurveTo(0, 0, -s, 0);
          ctx.quadraticCurveTo(0, 0, 0, -s);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
          ctx.fill();
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0"
    />
  );
}

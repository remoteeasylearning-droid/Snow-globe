import React, { useEffect, useRef, useState } from 'react';
import { PredictionItem, WINTER_GLOBE_BACKDROP_URL } from '../data/predictions';
import { PredictionArtwork } from './PredictionArtwork';

interface SnowGlobeProps {
  /** Currently revealed prediction, or null on initial state */
  prediction: PredictionItem | null;
  /** Whether the 2.5s magical swirl animation is active */
  isShaking: boolean;
  /** Unique integer incremented on every reveal to re-trigger entrance animation */
  revealKey: number;
  /** Triggered when the child physically shakes the globe with mouse or finger */
  onManualShake: () => void;
  /** Called during manual drag to let audio unlock quietly */
  onPointerInteract?: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  opacity: number;
  kind: 'snow' | 'gold' | 'silver' | 'star';
  phase: number;
  twinkleSpeed: number;
  life?: number;
}

/**
 * Interactive crystal snow globe centerpiece with:
 * - Realistic layered glass optics, specular reflections, and silver-gold pedestal
 * - Volumetric canvas snow & glitter swirl physics (responds to button AND physical drag!)
 * - Seamless 3D fairytale diorama backdrop and simultaneous floating prediction artwork
 */
export function SnowGlobe({
  prediction,
  isShaking,
  revealKey,
  onManualShake,
  onPointerInteract,
}: SnowGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const swirlRef = useRef<number>(0); // 0 = gentle idle, 1 = full blizzard swirl
  const impulseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isShakingRef = useRef<boolean>(isShaking);

  // Manual drag-to-shake state
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number; rot: number }>({
    x: 0,
    y: 0,
    rot: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    accumDistance: number;
    triggered: boolean;
  } | null>(null);

  const [backdropFailed, setBackdropFailed] = useState(false);

  // Boost swirl when isShaking becomes true
  useEffect(() => {
    isShakingRef.current = isShaking;
    if (isShaking) {
      swirlRef.current = 1;
      impulseRef.current = { x: (Math.random() - 0.5) * 4, y: -3.6 };
    }
  }, [isShaking]);

  // Physics loop for snow, silver glitter, and golden fairy sparkles inside the glass sphere
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const SIZE = 420;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = SIZE / 2;
    const cy = SIZE / 2;
    const radius = SIZE / 2 - 4;

    const particleCount = 138;
    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.sqrt(Math.random()) * (radius - 12);
      const roll = i % 16;
      const kind: Particle['kind'] =
        roll === 0 || roll === 7
          ? 'gold'
          : roll === 3
            ? 'star'
            : roll === 11
              ? 'silver'
              : 'snow';

      return {
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        vx: (Math.random() - 0.5) * 0.45,
        vy: 0.25 + Math.random() * 0.65,
        r:
          kind === 'star'
            ? 2.6 + Math.random() * 2.1
            : kind === 'gold'
              ? 1.5 + Math.random() * 1.9
              : 1.4 + Math.random() * 2.7,
        opacity: 0.5 + Math.random() * 0.5,
        kind,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 1.8 + Math.random() * 2.8,
      };
    });

    let rafId = 0;
    let time = 0;

    const render = () => {
      ctx.clearRect(0, 0, SIZE, SIZE);
      time += 0.025;

      // Decay swirl smoothly after shake ends so snow settles gracefully
      if (isShakingRef.current) {
        swirlRef.current = Math.min(1, swirlRef.current + 0.06);
      } else {
        swirlRef.current = Math.max(0, swirlRef.current - 0.014);
      }

      const swirl = swirlRef.current;
      const impX = impulseRef.current.x;
      const impY = impulseRef.current.y;
      impulseRef.current.x *= 0.88;
      impulseRef.current.y *= 0.88;

      for (const p of particles) {
        if (!prefersReduced) {
          const dx = p.x - cx;
          const dy = p.y - cy;
          const dist = Math.hypot(dx, dy) || 1;

          // Tangential vortex force during shake
          const tangentX = -dy / dist;
          const tangentY = dx / dist;
          const vortexStrength = swirl * (0.28 + (1 - dist / radius) * 0.34);

          p.vx += tangentX * vortexStrength + impX * 0.22;
          p.vy += tangentY * vortexStrength + impY * 0.22;

          // Gentle upward lift at peak swirl + gravity settling
          if (swirl > 0.25) {
            p.vy -= 0.08 * swirl;
          } else {
            p.vy += 0.018;
          }

          // Ambient gentle snow wobble
          p.vx += Math.sin(time * 0.9 + p.phase) * 0.018;

          // Velocity damping
          const maxSpeed = 1.4 + swirl * 6.8;
          const damp = swirl > 0.2 ? 0.98 : 0.955;
          p.vx *= damp;
          p.vy *= damp;

          const speed = Math.hypot(p.vx, p.vy);
          if (speed > maxSpeed) {
            p.vx = (p.vx / speed) * maxSpeed;
            p.vy = (p.vy / speed) * maxSpeed;
          }

          p.x += p.vx;
          p.y += p.vy + (swirl < 0.15 ? 0.22 : 0);

          // Keep particles gracefully inside the spherical glass boundary
          const ndx = p.x - cx;
          const ndy = p.y - cy;
          const ndist = Math.hypot(ndx, ndy);
          if (ndist > radius - 6) {
            const nx = ndx / ndist;
            const ny = ndy / ndist;
            p.x = cx + nx * (radius - 6);
            p.y = cy + ny * (radius - 6);
            // Soft bounce off glass curve
            const dot = p.vx * nx + p.vy * ny;
            p.vx = (p.vx - 1.5 * dot * nx) * 0.6;
            p.vy = (p.vy - 1.5 * dot * ny) * 0.6;
          }

          // When calm, gently recycle snowflakes that settle on bottom snowdrift
          if (swirl < 0.08 && p.y > cy + radius * 0.72 && Math.random() < 0.04) {
            p.y = cy - radius * (0.65 + Math.random() * 0.22);
            p.x = cx + (Math.random() - 0.5) * radius * 1.15;
            p.vy = 0.2 + Math.random() * 0.35;
          }
        }

        // Draw particle with delicate shimmer
        const twinkle = 0.55 + 0.45 * Math.sin(time * p.twinkleSpeed + p.phase);
        const alpha =
          p.kind === 'snow'
            ? p.opacity * (0.72 + swirl * 0.28)
            : p.opacity * (0.45 + twinkle * 0.55 + swirl * 0.28);

        if (p.kind === 'star' || (p.kind === 'gold' && swirl > 0.35)) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(time * 0.7 + p.phase);
          const s = p.r * (1.2 + swirl * 0.45);
          ctx.fillStyle =
            p.kind === 'gold'
              ? `rgba(255, 224, 130, ${Math.min(1, alpha)})`
              : `rgba(255, 255, 255, ${Math.min(1, alpha)})`;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(0, 0, s, 0);
          ctx.quadraticCurveTo(0, 0, 0, s);
          ctx.quadraticCurveTo(0, 0, -s, 0);
          ctx.quadraticCurveTo(0, 0, 0, -s);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'gold') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(246, 206, 108, ${Math.min(1, alpha)})`;
          ctx.fill();
        } else if (p.kind === 'silver') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(218, 228, 246, ${Math.min(1, alpha)})`;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha)})`;
          ctx.fill();
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Pointer drag-to-shake handlers (works seamlessly for mouse & touch)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerInteract?.();
    if (isShaking) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      accumDistance: 0,
      triggered: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStartRef.current;
    if (!state || state.pointerId !== e.pointerId || state.triggered) return;

    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;
    const stepX = e.clientX - state.lastX;
    const stepY = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;

    const stepDist = Math.hypot(stepX, stepY);
    state.accumDistance += stepDist;

    // Live snow physics impulse directly following the child's hand!
    impulseRef.current.x = Math.max(-6, Math.min(6, stepX * 0.45));
    impulseRef.current.y = Math.max(-6, Math.min(6, stepY * 0.45));
    swirlRef.current = Math.min(0.85, swirlRef.current + stepDist * 0.008);

    // Constrained springy visual follow
    const clampedX = Math.max(-34, Math.min(34, dx * 0.52));
    const clampedY = Math.max(-22, Math.min(22, dy * 0.42));
    const rot = Math.max(-10, Math.min(10, clampedX * 0.28));
    setDragOffset({ x: clampedX, y: clampedY, rot });

    // Trigger full magical shake once child shakes back and forth or pulls decisively
    if (state.accumDistance >= 125) {
      state.triggered = true;
      setIsDragging(false);
      setDragOffset({ x: 0, y: 0, rot: 0 });
      onManualShake();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStartRef.current;
    if (!state || state.pointerId !== e.pointerId) return;

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }

    // Also allow a playful direct tap on the globe to trigger shake if not dragged far
    if (!state.triggered && state.accumDistance < 14 && !isShaking) {
      onManualShake();
    }

    dragStartRef.current = null;
    setIsDragging(false);
    setDragOffset({ x: 0, y: 0, rot: 0 });
  };

  const showPrediction = Boolean(prediction && !isShaking);

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Ambient soft sky-blue & lavender halo glow behind the entire globe */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-8 sm:-inset-12 rounded-full blur-3xl transition-opacity duration-700 ${
          isShaking ? 'opacity-95' : 'opacity-70'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.9) 0%, rgba(186,220,252,0.52) 42%, rgba(206,192,242,0.42) 68%, rgba(255,255,255,0) 85%)',
        }}
      />

      {/* Interactive movable globe assembly (sphere + pedestal move as one real object) */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Снігова куля передбачень — перетягни або натисни, щоб струсити"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPointerInteract?.();
            if (!isShaking) onManualShake();
          }
        }}
        className={`relative flex flex-col items-center touch-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#a795de]/50 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent rounded-full ${
          isDragging ? 'cursor-grabbing' : isShaking ? 'cursor-default' : 'cursor-grab'
        } ${isShaking ? 'animate-globe-shake' : ''}`}
        style={
          !isShaking
            ? {
                transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(${dragOffset.rot}deg)`,
                transition: isDragging
                  ? 'transform 40ms linear'
                  : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
              }
            : undefined
        }
      >
        {/* Main Crystal Glass Sphere */}
        <div
          className="relative w-[276px] h-[276px] sm:w-[356px] sm:h-[356px] lg:w-[404px] lg:h-[404px] rounded-full overflow-hidden z-10"
          style={{
            boxShadow:
              '0 28px 60px -18px rgba(56, 78, 128, 0.30), 0 0 0 1.5px rgba(255, 255, 255, 0.82), 0 0 38px rgba(182, 212, 248, 0.55), inset 0 -22px 42px rgba(110, 128, 184, 0.25), inset 0 16px 32px rgba(255, 255, 255, 0.65)',
          }}
        >
          {/* Layer 1: Inner fairytale winter diorama world */}
          <div className="absolute inset-0">
            {!backdropFailed ? (
              <img
                src={WINTER_GLOBE_BACKDROP_URL}
                alt="Зимовий казковий світ всередині кулі"
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() => setBackdropFailed(true)}
                className={`w-full h-full object-cover transition-all duration-700 ${
                  showPrediction
                    ? 'scale-[1.42] blur-[3px] opacity-72 saturate-90'
                    : isShaking
                      ? 'scale-[1.36] blur-[1.5px] opacity-90'
                      : 'scale-[1.32] opacity-100'
                }`}
                style={{ objectPosition: '50% 38%' }}
              />
            ) : (
              <div
                className="w-full h-full"
                style={{
                  background:
                    'radial-gradient(circle at 50% 32%, #f4f9ff 0%, #cde4fa 45%, #c7bfe8 80%, #9b96c8 100%)',
                }}
              />
            )}
          </div>

          {/* Layer 2: Soft inner atmospheric mist for dreamy glass depth */}
          <div
            aria-hidden="true"
            className="absolute inset-0 transition-opacity duration-500"
            style={{
              background: showPrediction
                ? 'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.68) 0%, rgba(226,238,255,0.52) 52%, rgba(164,182,226,0.34) 100%)'
                : 'radial-gradient(circle at 50% 36%, rgba(255,255,255,0.16) 0%, rgba(188,215,248,0.14) 55%, rgba(114,132,188,0.28) 100%)',
            }}
          />

          {/* Layer 3: Revealed Prediction Illustration centered magically inside the sphere */}
          {prediction && (
            <div
              key={revealKey}
              className={`absolute inset-0 flex items-center justify-center p-6 sm:p-8 transition-opacity duration-500 ${
                isShaking ? 'opacity-0 scale-90' : 'opacity-100 animate-reveal-figure'
              }`}
            >
              {/* Soft inner halo behind revealed wonder */}
              <div
                aria-hidden="true"
                className="absolute inset-5 sm:inset-7 rounded-full animate-halo-pulse"
                style={{ background: prediction.glowGradient }}
              />
              <div className="relative w-full h-full flex items-center justify-center">
                <PredictionArtwork item={prediction} variant="hero" />
              </div>
            </div>
          )}

          {/* Layer 4: Live swirling snow, glitter & twinkling golden stars canvas */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none z-20"
          />

          {/* Layer 5: Extra luminous swirl flash at peak shaking */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 pointer-events-none z-25 transition-opacity duration-500 ${
              isShaking ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.6) 0%, rgba(212,232,255,0.28) 54%, rgba(226,214,255,0.22) 100%)',
            }}
          />

          {/* Layer 6: Sculpted snowy drift rim inside bottom edge of the glass */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[15%] pointer-events-none z-20"
            style={{
              background:
                'radial-gradient(ellipse 90% 95% at 50% 108%, rgba(255,255,255,0.92) 0%, rgba(235,244,255,0.65) 55%, rgba(255,255,255,0) 100%)',
            }}
          />

          {/* Layer 7: Realistic crystalline glass reflections & curved specular highlights */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full pointer-events-none z-30"
            style={{
              boxShadow:
                'inset 0 0 0 3px rgba(255,255,255,0.52), inset 0 -16px 34px rgba(105, 118, 172, 0.28), inset 14px 14px 28px rgba(255,255,255,0.34)',
            }}
          />

          {/* Main upper-left curved glass highlight crescent */}
          <svg
            aria-hidden="true"
            viewBox="0 0 200 200"
            className="absolute inset-0 w-full h-full pointer-events-none z-30"
          >
            <defs>
              <linearGradient id="glassShineTop" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
                <stop offset="55%" stopColor="#ffffff" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="glassRimBottom" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#d9cfff" stopOpacity="0.48" />
                <stop offset="55%" stopColor="#d5ecff" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M36 92 C35 58 58 29 94 26 C82 34 62 49 52 72 C46 86 44 96 42 104 C38 102 36 97 36 92 Z"
              fill="url(#glassShineTop)"
            />
            <ellipse
              cx="56"
              cy="46"
              rx="13"
              ry="6"
              transform="rotate(-38 56 46)"
              fill="#ffffff"
              fillOpacity="0.72"
            />
            <path
              d="M164 108 C164 140 142 168 110 174 C126 164 145 148 154 126 C158 116 160 110 162 104 Z"
              fill="url(#glassRimBottom)"
            />
          </svg>

          {/* Subtle ambient tiny twinkling stars resting near glass rim */}
          <span
            aria-hidden="true"
            className="absolute top-[15%] right-[19%] w-2.5 h-2.5 pointer-events-none z-30"
            style={{ animation: 'star-twinkle 3.2s ease-in-out infinite' }}
          >
            <svg viewBox="0 0 24 24" fill="#ffe79e" className="w-full h-full drop-shadow-[0_0_4px_rgba(255,220,120,0.9)]">
              <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
            </svg>
          </span>
          <span
            aria-hidden="true"
            className="absolute top-[28%] left-[14%] w-2 h-2 pointer-events-none z-30"
            style={{ animation: 'star-twinkle 2.7s ease-in-out 1.1s infinite' }}
          >
            <svg viewBox="0 0 24 24" fill="#ffffff" className="w-full h-full">
              <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
            </svg>
          </span>
        </div>

        {/* Sculpted Decorative Pedestal Base (pearl silver, lavender-slate & gold trim) */}
        <div className="relative -mt-8 sm:-mt-10 z-20 flex flex-col items-center pointer-events-none">
          {/* Metallic gold collar ring embracing the sphere base */}
          <div
            className="w-[176px] sm:w-[228px] lg:w-[258px] h-[14px] sm:h-[16px] rounded-[50%]"
            style={{
              background:
                'linear-gradient(90deg, #b88c32 0%, #f5d684 26%, #fff3c7 50%, #e0b34c 76%, #9f7523 100%)',
              boxShadow: '0 4px 10px rgba(72, 60, 42, 0.25), inset 0 1px 2px rgba(255,255,255,0.85)',
            }}
          />

          {/* Main beveled porcelain-silver pedestal body */}
          <div
            className="relative -mt-1.5 w-[206px] sm:w-[266px] lg:w-[300px] h-[48px] sm:h-[58px] lg:h-[64px]"
            style={{
              clipPath: 'polygon(9% 0%, 91% 0%, 100% 100%, 0% 100%)',
              borderRadius: '0 0 22px 22px',
              background:
                'linear-gradient(90deg, #a7b4cc 0%, #d8e1f0 22%, #ffffff 48%, #dde4f3 76%, #9eaac4 100%)',
              boxShadow:
                'inset 0 6px 12px rgba(102, 114, 152, 0.22), inset 0 -6px 10px rgba(255,255,255,0.65)',
            }}
          >
            {/* Delicate recessed gold filigree line */}
            <div
              className="absolute inset-x-[12%] top-[44%] h-[2px] rounded-full opacity-75"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, #d6a43e 20%, #fae094 50%, #d6a43e 80%, transparent 100%)',
              }}
            />
            {/* Tiny centered carved golden winter star emblem */}
            <div className="absolute inset-0 flex items-center justify-center pt-0.5">
              <div
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center"
                style={{
                  background:
                    'linear-gradient(135deg, #fff5cf 0%, #e6b952 55%, #b88424 100%)',
                  boxShadow: '0 2px 5px rgba(72, 62, 50, 0.26), inset 0 1px 1px rgba(255,255,255,0.85)',
                }}
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#fffef4]">
                  <path d="M12 2 L14.4 9.2 L22 12 L14.4 14.8 L12 22 L9.6 14.8 L2 12 L9.6 9.2 Z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Wide rounded pedestal foot lip */}
          <div
            className="-mt-1 w-[222px] sm:w-[286px] lg:w-[322px] h-[16px] sm:h-[18px] rounded-[999px]"
            style={{
              background:
                'linear-gradient(90deg, #98a6c0 0%, #cdd7e8 24%, #f4f7fd 50%, #cbd5e8 78%, #8f9db8 100%)',
              boxShadow:
                '0 10px 22px -6px rgba(56, 72, 112, 0.34), inset 0 2px 3px rgba(255,255,255,0.75)',
            }}
          />
          {/* Thin golden base trim line */}
          <div
            className="-mt-[5px] w-[208px] sm:w-[270px] lg:w-[304px] h-[3px] rounded-full opacity-80"
            style={{
              background:
                'linear-gradient(90deg, #b88c32 0%, #f5d684 30%, #fff4c8 50%, #e0b34c 72%, #9f7523 100%)',
            }}
          />
        </div>

        {/* Soft ambient ground contact shadow beneath the snow globe */}
        <div
          aria-hidden="true"
          className="-mt-1.5 w-[210px] sm:w-[276px] lg:w-[310px] h-[22px] rounded-[50%] blur-md pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(64, 80, 124, 0.24) 0%, rgba(124, 138, 184, 0.08) 62%, rgba(255,255,255,0) 100%)',
          }}
        />
      </div>
    </div>
  );
}

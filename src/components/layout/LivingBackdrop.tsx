import { useEffect, useRef } from 'react';

interface LivingBackdropProps {
  darkMode: boolean;
  routeKey: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  tone: 'moss' | 'copper' | 'ink';
}

function getRouteShift(routeKey: string): { x: number; y: number } {
  if (routeKey === '/') return { x: 0, y: 0 };
  if (routeKey === '/setoran') return { x: -42, y: 18 };
  if (routeKey === '/setoran/baru') return { x: 38, y: -24 };
  if (routeKey === '/master') return { x: -28, y: -32 };
  return { x: 18, y: 14 };
}

function seededRandom(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function createParticles(width: number, height: number): Particle[] {
  const count = width >= 768 ? 32 : 18;
  const rand = seededRandom(20261210);
  const tones: Particle['tone'][] = ['moss', 'copper', 'ink'];
  return Array.from({ length: count }, (_, idx) => ({
    x: rand() * width,
    y: rand() * height,
    vx: (rand() - 0.5) * 0.18,
    vy: -(0.14 + rand() * 0.28),
    radius: 1.4 + rand() * 1.9,
    phase: rand() * Math.PI * 2,
    tone: tones[idx % tones.length],
  }));
}

function getToneColor(tone: Particle['tone'], isDark: boolean, alpha: number): string {
  if (tone === 'moss') {
    return isDark ? `rgba(95, 209, 159, ${alpha})` : `rgba(27, 94, 66, ${alpha})`;
  }
  if (tone === 'copper') {
    return isDark ? `rgba(244, 176, 100, ${alpha})` : `rgba(154, 66, 8, ${alpha})`;
  }
  return isDark ? `rgba(232, 226, 214, ${alpha})` : `rgba(79, 74, 66, ${alpha})`;
}

/**
 * Dynamic Botanical Foundry Living Backdrop:
 * 1) Shifting Botanical Aurora Orbs (route-aware)
 * 2) Pointer-Reactive Botanical Spotlight
 * 3) Architectural Drafting Dot Matrix (inverse parallax)
 * 4) Interactive 2D Canvas Luminous Light Motes
 */
export function LivingBackdrop({ darkMode, routeKey }: LivingBackdropProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const darkModeRef = useRef(darkMode);
  const drawStaticRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    darkModeRef.current = darkMode;
    drawStaticRef.current?.();
  }, [darkMode]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles = createParticles(width, height);

    let targetX = width * 0.5;
    let targetY = height * 0.28;
    let currentX = targetX;
    let currentY = targetY;
    let pointerActive = false;

    let targetScroll = Math.min(window.scrollY || 0, 240);
    let currentScroll = targetScroll;

    let rafId = 0;
    let time = 0;

    const syncCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createParticles(width, height);
    };

    const writeCssVars = () => {
      const normX = width > 0 ? (currentX / width - 0.5) * 2 : 0;
      const normY = height > 0 ? (currentY / height - 0.5) * 2 : 0;
      root.style.setProperty('--bg-mx', `${currentX.toFixed(1)}px`);
      root.style.setProperty('--bg-my', `${currentY.toFixed(1)}px`);
      root.style.setProperty('--bg-px', `${(normX * 28).toFixed(2)}px`);
      root.style.setProperty('--bg-py', `${(normY * 20).toFixed(2)}px`);
      root.style.setProperty('--bg-scroll', `${currentScroll.toFixed(1)}px`);
    };

    const drawParticles = (animateStep: boolean) => {
      const isDark = darkModeRef.current;
      ctx.clearRect(0, 0, width, height);

      if (animateStep) {
        time += 0.016;
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (animateStep) {
          p.x += p.vx + Math.sin(time + p.phase) * 0.14;
          p.y += p.vy;

          if (pointerActive && finePointerQuery.matches) {
            const dx = p.x - currentX;
            const dy = p.y - currentY;
            const dist = Math.hypot(dx, dy);
            if (dist > 1 && dist < 145) {
              const force = ((145 - dist) / 145) * 0.42;
              p.x += (dx / dist) * force;
              p.y += (dy / dist) * force;
            }
          }

          if (p.y < -16) p.y = height + 16;
          if (p.y > height + 16) p.y = -16;
          if (p.x < -16) p.x = width + 16;
          if (p.x > width + 16) p.x = -16;
        }
      }

      // Draw luminous botanical motes
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let boost = 0;
        if (pointerActive && finePointerQuery.matches) {
          const dist = Math.hypot(p.x - currentX, p.y - currentY);
          if (dist < 145) {
            boost = (145 - dist) / 145;
          }
        }
        const baseAlpha = isDark ? 0.48 : 0.36;
        const alpha = Math.min(baseAlpha + boost * 0.34, 0.85);
        ctx.fillStyle = getToneColor(p.tone, isDark, alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + boost * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    drawStaticRef.current = () => {
      if (motionQuery.matches) {
        drawParticles(false);
      }
    };

    const tick = () => {
      if (!document.hidden && !motionQuery.matches) {
        currentX += (targetX - currentX) * 0.08;
        currentY += (targetY - currentY) * 0.08;
        currentScroll += (targetScroll - currentScroll) * 0.08;
        writeCssVars();
        drawParticles(true);
      }
      if (!motionQuery.matches) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!finePointerQuery.matches) return;
      pointerActive = true;
      targetX = event.clientX;
      targetY = event.clientY;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onScroll = () => {
      targetScroll = Math.min(window.scrollY || 0, 240);
    };

    const onResize = () => {
      syncCanvasSize();
      if (motionQuery.matches) {
        drawParticles(false);
      }
    };

    const onMotionChange = () => {
      window.cancelAnimationFrame(rafId);
      if (motionQuery.matches) {
        currentX = width * 0.5;
        currentY = height * 0.28;
        currentScroll = 0;
        writeCssVars();
        drawParticles(false);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    syncCanvasSize();
    writeCssVars();

    if (motionQuery.matches) {
      drawParticles(false);
    } else {
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      drawStaticRef.current = null;
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  const shift = getRouteShift(routeKey);
  const mossAlpha = darkMode ? 0.44 : 0.24;
  const copperAlpha = darkMode ? 0.34 : 0.2;
  const steelAlpha = darkMode ? 0.28 : 0.16;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-testid="living-backdrop"
      className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden"
    >
      {/* Layer 1: Shifting Botanical Aurora Orbs (route-aware + parallax) */}
      <div
        className="absolute inset-0"
        style={{
          transform: `translate3d(calc(${shift.x}px + var(--bg-px, 0px) * 0.6), calc(${shift.y}px + var(--bg-py, 0px) * 0.6), 0)`,
          transition: 'transform 900ms var(--ease-out)',
        }}
      >
        <div
          className="sd-aurora-a absolute -right-36 -top-32 h-[560px] w-[560px] rounded-full blur-3xl sm:h-[680px] sm:w-[680px]"
          style={{
            background: `radial-gradient(circle at center, rgb(var(--sd-moss) / ${mossAlpha}) 0%, transparent 68%)`,
          }}
        />
        <div
          className="sd-aurora-b absolute -bottom-44 -left-36 h-[520px] w-[520px] rounded-full blur-3xl sm:h-[640px] sm:w-[640px]"
          style={{
            background: `radial-gradient(circle at center, rgb(var(--sd-copper) / ${copperAlpha}) 0%, transparent 68%)`,
          }}
        />
        <div
          className="sd-aurora-c absolute left-[24%] top-[28%] h-[460px] w-[460px] rounded-full blur-3xl sm:h-[560px] sm:w-[560px]"
          style={{
            background: `radial-gradient(circle at center, rgb(var(--sd-steel) / ${steelAlpha}) 0%, transparent 70%)`,
          }}
        />
      </div>

      {/* Layer 2: Pointer-Reactive Botanical Spotlight */}
      <div
        className="absolute hidden h-[460px] w-[460px] rounded-full blur-2xl md:block"
        style={{
          transform: 'translate3d(calc(var(--bg-mx, 50vw) - 230px), calc(var(--bg-my, 28vh) - 230px), 0)',
          background: darkMode
            ? 'radial-gradient(circle at center, rgb(var(--sd-moss) / 0.22) 0%, rgb(var(--sd-copper) / 0.1) 44%, transparent 72%)'
            : 'radial-gradient(circle at center, rgb(var(--sd-moss) / 0.14) 0%, rgb(var(--sd-copper) / 0.08) 44%, transparent 72%)',
        }}
      />

      {/* Layer 3: Architectural Drafting Dot Matrix (inverse parallax) */}
      <div
        className="sd-dot-grid absolute -inset-12 opacity-65 dark:opacity-55"
        style={{
          transform:
            'translate3d(calc(var(--bg-px, 0px) * -0.25), calc(var(--bg-py, 0px) * -0.25 + var(--bg-scroll, 0px) * -0.04), 0)',
        }}
      />

      {/* Layer 4: Interactive Canvas Luminous Light Motes */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

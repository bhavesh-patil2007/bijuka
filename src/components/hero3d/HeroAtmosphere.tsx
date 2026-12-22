'use client';

import { useEffect, useRef } from 'react';

interface HeroAtmosphereProps {
  /** Number of drifting pollen / firefly dots (recommended 40-80) */
  count: number;
  /** Optional FPS callback (used only when ?debug=1) */
  onFps?: (fps: number) => void;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftAmp: number;
  phase: number;
  alpha: number;
  warm: boolean;
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Lightweight 2D Canvas bokeh pollen / firefly particles matching the golden-hour meadow photo.
 * Zero WebGL cost; automatically pauses when off-screen or tab is hidden.
 */
export default function HeroAtmosphere({ count, onFps }: HeroAtmosphereProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rand = seededRandom(257);
    let width = 1;
    let height = 1;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      // Bias ~45% toward the left where the photo's natural golden bokeh sits
      const leftBias = i < count * 0.45 ? rand() * 0.45 : rand();
      return {
        x: leftBias * width,
        y: rand() * height,
        r: 1.2 + rand() * 2.8,
        speedY: 8 + rand() * 14,
        driftAmp: 10 + rand() * 22,
        phase: rand() * Math.PI * 2,
        alpha: 0.22 + rand() * 0.5,
        warm: rand() > 0.35,
      };
    });

    let rafId = 0;
    let isInView = true;
    let isTabVisible = !document.hidden;
    let isPaused = false;
    let lastTime = performance.now();
    let frameCount = 0;
    let fpsAccum = 0;
    let lastFpsReport = performance.now();

    const render = (now: number) => {
      if (isPaused) return;
      rafId = requestAnimationFrame(render);
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      const t = now * 0.001;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y -= p.speedY * dt;
        if (p.y < -12) {
          p.y = height + 8;
          p.x = (i < count * 0.45 ? rand() * 0.48 : rand()) * width;
        }
        const px = p.x + Math.sin(t * 0.55 + p.phase) * p.driftAmp;
        const twinkle = 0.65 + 0.35 * Math.sin(t * 1.4 + p.phase * 1.7);
        const a = p.alpha * twinkle;

        const grad = ctx.createRadialGradient(px, p.y, 0, px, p.y, p.r * 3.2);
        if (p.warm) {
          grad.addColorStop(0, `rgba(255, 244, 186, ${a})`);
          grad.addColorStop(0.45, `rgba(190, 235, 130, ${a * 0.45})`);
          grad.addColorStop(1, 'rgba(190, 235, 130, 0)');
        } else {
          grad.addColorStop(0, `rgba(220, 255, 210, ${a * 0.85})`);
          grad.addColorStop(0.5, `rgba(110, 231, 183, ${a * 0.3})`);
          grad.addColorStop(1, 'rgba(110, 231, 183, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, p.y, p.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (onFps) {
        frameCount += 1;
        fpsAccum += dt;
        if (now - lastFpsReport >= 600) {
          onFps(Math.round(frameCount / Math.max(fpsAccum, 0.001)));
          frameCount = 0;
          fpsAccum = 0;
          lastFpsReport = now;
        }
      }
    };

    const syncLoop = () => {
      const shouldRun = isInView && isTabVisible;
      if (shouldRun && isPaused) {
        isPaused = false;
        lastTime = performance.now();
        rafId = requestAnimationFrame(render);
      } else if (!shouldRun && !isPaused) {
        isPaused = true;
        cancelAnimationFrame(rafId);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isInView = Boolean(entries[0]?.isIntersecting);
        syncLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', resize, { passive: true });

    rafId = requestAnimationFrame(render);

    return () => {
      isPaused = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', resize);
    };
  }, [count, onFps]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

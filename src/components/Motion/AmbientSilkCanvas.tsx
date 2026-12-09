import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useIsMobileViewport } from '@/hooks/useOverlayBehavior';

/**
 * Lightweight, IntersectionObserver-paused ambient silk light canvas.
 * Renders subtle champagne and lavender atmospheric diffusion on desktop only.
 */
export const AmbientSilkCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isMobile = useIsMobileViewport(768);

  useEffect(() => {
    if (prefersReducedMotion || isMobile) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let isVisible = true;
    let t = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(320, Math.floor(rect.width * 0.5));
      canvas.height = Math.max(200, Math.floor(rect.height * 0.5));
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const draw = () => {
      if (isVisible) {
        t += 0.0045;
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        // Soft lavender diffusion orb
        const x1 = w * (0.28 + Math.sin(t) * 0.06);
        const y1 = h * (0.34 + Math.cos(t * 0.8) * 0.05);
        const g1 = ctx.createRadialGradient(x1, y1, 0, x1, y1, w * 0.42);
        g1.addColorStop(0, 'rgba(220, 210, 232, 0.14)');
        g1.addColorStop(1, 'rgba(220, 210, 232, 0)');
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, w, h);

        // Warm champagne & blush satin reflection
        const x2 = w * (0.72 + Math.cos(t * 0.7) * 0.05);
        const y2 = h * (0.64 + Math.sin(t * 0.9) * 0.05);
        const g2 = ctx.createRadialGradient(x2, y2, 0, x2, y2, w * 0.45);
        g2.addColorStop(0, 'rgba(232, 216, 195, 0.15)');
        g2.addColorStop(0.55, 'rgba(232, 196, 201, 0.06)');
        g2.addColorStop(1, 'rgba(232, 196, 201, 0)');
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, w, h);
      }
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      observer.disconnect();
    };
  }, [prefersReducedMotion, isMobile]);

  if (prefersReducedMotion || isMobile) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
        mixBlendMode: 'screen',
      }}
    />
  );
};

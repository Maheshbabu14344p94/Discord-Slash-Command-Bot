'use client';

import React, { useEffect, useRef } from 'react';

interface ColorHub {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  targetRadius: number;
}

interface Star {
  x: number;
  y: number;
  size: number;
  alpha: number;
  twinkleSpeed: number;
  driftSpeed: number;
}

export default function CanvasAurora() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // 1. Setup color hubs for drifting auroras
    const hubs: ColorHub[] = [
      {
        x: width * 0.2,
        y: height * 0.3,
        vx: 0.4,
        vy: 0.3,
        radius: Math.min(width, height) * 0.4,
        targetRadius: Math.min(width, height) * 0.4,
        color: 'rgba(124, 58, 237, 0.15)', // Violet
      },
      {
        x: width * 0.8,
        y: height * 0.7,
        vx: -0.3,
        vy: -0.4,
        radius: Math.min(width, height) * 0.45,
        targetRadius: Math.min(width, height) * 0.45,
        color: 'rgba(6, 182, 212, 0.12)', // Cyan
      },
      {
        x: width * 0.5,
        y: height * 0.5,
        vx: 0.2,
        vy: -0.3,
        radius: Math.min(width, height) * 0.5,
        targetRadius: Math.min(width, height) * 0.5,
        color: 'rgba(79, 70, 229, 0.1)', // Indigo
      },
    ];

    // 2. Setup drifting, twinkling stars
    const stars: Star[] = Array.from({ length: 80 }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 0.5 + Math.random() * 1.5,
      alpha: Math.random(),
      twinkleSpeed: 0.005 + Math.random() * 0.015,
      driftSpeed: 0.05 + Math.random() * 0.15,
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      
      // Re-scale hubs
      hubs.forEach((hub, idx) => {
        hub.radius = Math.min(width, height) * (0.4 + idx * 0.05);
        hub.targetRadius = hub.radius;
      });
    };

    window.addEventListener('resize', handleResize);

    // 3. Render Loop
    let time = 0;
    const render = () => {
      time += 0.001;
      ctx.fillStyle = '#070B14'; // Primary Deep Background
      ctx.fillRect(0, 0, width, height);

      // A. Draw Aurora Mesh (Drifting Color Hubs)
      ctx.globalCompositeOperation = 'screen';
      hubs.forEach((hub, idx) => {
        // Move hubs using organic trigonometric paths
        const angleX = time * (idx + 1) * 0.5;
        const angleY = time * (idx + 1) * 0.7;
        
        hub.x += Math.sin(angleX) * hub.vx * 1.2;
        hub.y += Math.cos(angleY) * hub.vy * 1.2;

        // Bounce off boundaries
        if (hub.x < 0 || hub.x > width) hub.vx *= -1;
        if (hub.y < 0 || hub.y > height) hub.vy *= -1;

        // Create fluid radial gradient for each hub
        const grad = ctx.createRadialGradient(hub.x, hub.y, 0, hub.x, hub.y, hub.radius);
        grad.addColorStop(0, hub.color);
        grad.addColorStop(1, 'rgba(7, 11, 20, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hub.x, hub.y, hub.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // B. Draw Twinkling & Drifting Stars
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#FFFFFF';
      stars.forEach((star) => {
        // Twinkle (oscillate opacity)
        star.alpha += star.twinkleSpeed;
        if (star.alpha > 1 || star.alpha < 0) {
          star.twinkleSpeed *= -1;
        }

        // Drift upward
        star.y -= star.driftSpeed;
        if (star.y < 0) {
          star.y = height;
          star.x = Math.random() * width;
        }

        // Draw star with glow
        ctx.globalAlpha = Math.max(0, Math.min(1, star.alpha));
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1.0; // Reset alpha

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-50 pointer-events-none"
      style={{ filter: 'contrast(1.05) saturate(1.1)' }}
    />
  );
}

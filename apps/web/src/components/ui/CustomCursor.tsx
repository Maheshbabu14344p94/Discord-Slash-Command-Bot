'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  angle: number;
  speed: number;
  size: number;
}

export default function CustomCursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [trailPosition, setTrailPosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const requestRef = useRef<number>(0);
  const targetPosition = useRef({ x: 0, y: 0 });
  const particleIdCounter = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Check if device supports hover (is a desktop)
    const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!mediaQuery.matches) return;

    setIsVisible(true);
    document.body.classList.add('custom-cursor-active');

    const handleMouseMove = (e: MouseMoveEvent) => {
      targetPosition.current = { x: e.clientX, y: e.clientY };
      setPosition({ x: e.clientX, y: e.clientY });

      // Check if hovering interactive element
      const target = e.target as HTMLElement;
      const isInteractive = 
        target.closest('button') || 
        target.closest('a') || 
        target.closest('input') || 
        target.closest('select') || 
        target.closest('textarea') || 
        target.closest('[role="button"]') ||
        target.closest('.interactive-hover') ||
        window.getComputedStyle(target).cursor === 'pointer';

      setIsHovered(!!isInteractive);
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    const handleMouseDown = (e: MouseEvent) => {
      // Spawn stardust particles on click
      const newParticles: Particle[] = Array.from({ length: 8 }).map(() => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 3;
        const size = 2 + Math.random() * 4;
        return {
          id: particleIdCounter.current++,
          x: e.clientX,
          y: e.clientY,
          angle,
          speed,
          size,
        };
      });

      setParticles((prev) => [...prev, ...newParticles].slice(-24)); // Cap active particles
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('mousedown', handleMouseDown);

    // Smooth trail interpolation (Spring Physics)
    const animateTrail = () => {
      setTrailPosition((prev) => {
        const dx = targetPosition.current.x - prev.x;
        const dy = targetPosition.current.y - prev.y;
        
        // Linear interpolation factor (lerp)
        const lerpFactor = 0.15; 
        
        return {
          x: prev.x + dx * lerpFactor,
          y: prev.y + dy * lerpFactor,
        };
      });

      // Update particle positions
      setParticles((prev) => 
        prev
          .map((p) => ({
            ...p,
            x: p.x + Math.cos(p.angle) * p.speed,
            y: p.y + Math.sin(p.angle) * p.speed,
            speed: p.speed * 0.92, // decay speed
          }))
          .filter((p) => p.speed > 0.1) // remove slow/dead particles
      );

      requestRef.current = requestAnimationFrame(animateTrail);
    };

    requestRef.current = requestAnimationFrame(animateTrail);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mousedown', handleMouseDown);
      cancelAnimationFrame(requestRef.current);
      document.body.classList.remove('custom-cursor-active');
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[99999] hidden md:block">
      {/* 1. Apple VisionOS-like Background Spotlight (follows mouse, shines on glass cards) */}
      <div
        className="fixed pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.15] blur-[120px] bg-gradient-to-r from-violet-600 to-cyan-500 transition-opacity duration-500"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          width: isHovered ? '400px' : '300px',
          height: isHovered ? '400px' : '300px',
        }}
      />

      {/* 2. Custom Cursor Trail (Outer Ring) */}
      <motion.div
        className="fixed -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-500/40 bg-violet-500/5 mix-blend-screen shadow-[0_0_15px_rgba(167,139,250,0.15)] pointer-events-none"
        animate={{
          width: isHovered ? 48 : 24,
          height: isHovered ? 48 : 24,
          borderColor: isHovered ? 'rgba(6, 182, 212, 0.6)' : 'rgba(124, 58, 237, 0.4)',
          backgroundColor: isHovered ? 'rgba(6, 182, 212, 0.08)' : 'rgba(124, 58, 237, 0.04)',
        }}
        transition={{ type: 'spring', stiffness: 350, damping: 28, mass: 0.8 }}
        style={{
          left: `${trailPosition.x}px`,
          top: `${trailPosition.y}px`,
        }}
      />

      {/* 3. Custom Cursor Core (Inner Dot) */}
      <div
        className="fixed w-1.5 h-1.5 -translate-x-1/2 -translate-y-1/2 bg-white rounded-full pointer-events-none shadow-[0_0_10px_white]"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
        }}
      />

      {/* 4. Click Particle Burst */}
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="fixed rounded-full bg-gradient-to-r from-cyan-400 to-violet-400 pointer-events-none"
            initial={{ opacity: 0.8, scale: 1 }}
            animate={{ opacity: 0, scale: 0.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            style={{
              left: `${p.x}px`,
              top: `${p.y}px`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              boxShadow: '0 0 8px rgba(6, 182, 212, 0.6)',
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

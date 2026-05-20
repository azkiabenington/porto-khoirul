'use client';

import React, { useEffect, useRef } from 'react';

export default function DynamicBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Completely disable particle animation loop on mobile to save CPU/battery
    const isMobile = window.innerWidth < 768;
    if (isMobile) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Just fill with solid dark background once and stop animation
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        ctx.fillStyle = 'rgba(9, 9, 11, 1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      alpha: number;
    }> = [];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    const initParticles = () => {
      particles = [];
      // Highly optimized particle count (cap at 35 particles max instead of 75)
      const count = Math.min(Math.floor((canvas.width * canvas.height) / 35000), 35);
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.3, // slower, gentler speeds
          vy: (Math.random() - 0.5) * 0.3,
          radius: Math.random() * 1.5 + 0.8, // smaller, lighter particles
          alpha: Math.random() * 0.4 + 0.1,
        });
      }
    };

    let mouse = { x: -9999, y: -9999 };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    resizeCanvas();

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Solid background
      ctx.fillStyle = 'rgba(9, 9, 11, 1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Render & connect particles
      particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;

        // Bounce boundaries
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(14, 165, 233, ${p.alpha})`; // Sleek cyan
        ctx.fill();

        // Connect to mouse coordinates
        const dxMouse = p.x - mouse.x;
        const dyMouse = p.y - mouse.y;
        
        // Fast boundary checking before doing heavy Math.sqrt calculation
        if (Math.abs(dxMouse) < 150 && Math.abs(dyMouse) < 150) {
          const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
          if (distMouse < 150) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(139, 92, 246, ${(1 - distMouse / 150) * 0.12})`; // Violet connector
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }

        // Connect to other particles
        for (let j = idx + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;

          // Fast inline bounding box check (O(1)) to bypass slow square root calculation
          if (Math.abs(dx) < 90 && Math.abs(dy) < 90) {
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 90) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = `rgba(113, 113, 122, ${(1 - dist / 90) * 0.08})`; // Sleek zinc connector
              ctx.lineWidth = 0.4;
              ctx.stroke();
            }
          }
        }
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
      style={{ willChange: 'transform' }}
    />
  );
}

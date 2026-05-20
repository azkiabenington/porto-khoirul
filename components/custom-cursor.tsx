'use client';

import React, { useEffect, useState, useRef } from 'react';

export default function CustomCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [trail, setTrail] = useState({ x: -100, y: -100 });
  const [hovered, setHovered] = useState(false);
  const [cursorText, setCursorText] = useState('');
  const [isVisible, setIsVisible] = useState(false);

  const trailRef = useRef({ x: -100, y: -100 });
  const targetRef = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      targetRef.current = { x: e.clientX, y: e.clientY };
      setPosition({ x: e.clientX, y: e.clientY });
      setIsVisible(true);

      // Check if hovering over clickable/special elements
      const target = e.target as HTMLElement;
      if (!target) return;

      const isClickable = 
        target.tagName === 'A' || 
        target.tagName === 'BUTTON' || 
        target.closest('button') || 
        target.closest('a') ||
        target.classList.contains('cursor-pointer') ||
        window.getComputedStyle(target).cursor === 'pointer';

      setHovered(!!isClickable);

      // Check for custom cursor text triggers
      const hasText = target.getAttribute('data-cursor-text') || target.closest('[data-cursor-text]')?.getAttribute('data-cursor-text');
      setCursorText(hasText || '');
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    // Smooth trail lag animation loop
    let animationFrameId: number;
    const updateTrail = () => {
      const ease = 0.15; // smoothness factor
      const nextX = trailRef.current.x + (targetRef.current.x - trailRef.current.x) * ease;
      const nextY = trailRef.current.y + (targetRef.current.y - trailRef.current.y) * ease;

      trailRef.current = { x: nextX, y: nextY };
      setTrail({ x: nextX, y: nextY });

      animationFrameId = requestAnimationFrame(updateTrail);
    };

    animationFrameId = requestAnimationFrame(updateTrail);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <>
      {/* Sleek center dot */}
      <div
        className="fixed w-2 h-2 bg-cyan-400 rounded-full pointer-events-none z-50 transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-100 ease-out"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          scale: hovered ? '0' : '1',
        }}
      />
      
      {/* Outer lagging glassmorphic ring */}
      <div
        className="fixed rounded-full pointer-events-none z-50 transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300 flex items-center justify-center font-bold text-[8px] tracking-widest text-black uppercase"
        style={{
          left: `${trail.x}px`,
          top: `${trail.y}px`,
          width: hovered ? (cursorText ? '56px' : '36px') : '20px',
          height: hovered ? (cursorText ? '56px' : '36px') : '20px',
          backgroundColor: hovered ? 'rgba(34, 211, 238, 0.9)' : 'transparent', // solid glowing cyan on hover
          border: hovered ? '1px solid rgb(34, 211, 238)' : '1px solid rgba(34, 211, 238, 0.4)',
          boxShadow: hovered ? '0 0 15px rgba(34, 211, 238, 0.4)' : 'none',
        }}
      >
        {cursorText}
      </div>
    </>
  );
}

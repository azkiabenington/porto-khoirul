'use client';

import React, { useEffect, useRef } from 'react';

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const isTouchDevice = useRef(false);

  useEffect(() => {
    // Detect mobile/touch devices and disable custom cursor
    const checkTouchDevice = () => {
      isTouchDevice.current = 
        'ontouchstart' in window || 
        navigator.maxTouchPoints > 0 ||
        window.matchMedia('(pointer: coarse)').matches;
    };
    
    checkTouchDevice();
    if (isTouchDevice.current) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    let isVisible = false;
    let isHovered = false;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!isVisible) {
        isVisible = true;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
      }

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

      if (isClickable !== isHovered) {
        isHovered = isClickable;
        if (isHovered) {
          // Hover state styling: expand ring, hide dot
          dot.style.transform = 'translate(-50%, -50%) scale(0)';
          ring.style.width = '36px';
          ring.style.height = '36px';
          ring.style.backgroundColor = 'rgba(34, 211, 238, 0.9)'; // glowing cyan
          ring.style.borderColor = 'rgb(34, 211, 238)';
          ring.style.boxShadow = '0 0 15px rgba(34, 211, 238, 0.4)';
        } else {
          // Default state styling
          dot.style.transform = 'translate(-50%, -50%) scale(1)';
          ring.style.width = '20px';
          ring.style.height = '20px';
          ring.style.backgroundColor = 'transparent';
          ring.style.borderColor = 'rgba(34, 211, 238, 0.4)';
          ring.style.boxShadow = 'none';
        }
      }

      // Check for custom cursor text
      const cursorText = target.getAttribute('data-cursor-text') || target.closest('[data-cursor-text]')?.getAttribute('data-cursor-text');
      ring.textContent = cursorText || '';
      if (cursorText) {
        ring.style.width = '56px';
        ring.style.height = '56px';
        ring.style.color = '#000000';
      }
    };

    const handleMouseLeave = () => {
      isVisible = false;
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    // Butter-smooth trail animation via requestAnimationFrame (no React re-renders)
    let animationFrameId: number;
    const updateTrail = () => {
      const ease = 0.15; // trail lag ease factor
      ringX += (mouseX - ringX) * ease;
      ringY += (mouseY - ringY) * ease;

      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;

      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;

      animationFrameId = requestAnimationFrame(updateTrail);
    };

    animationFrameId = requestAnimationFrame(updateTrail);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Return DOM elements directly. Styling is done via direct Ref manipulation.
  return (
    <>
      <div
        ref={dotRef}
        className="fixed w-2 h-2 bg-cyan-400 rounded-full pointer-events-none z-50 transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-150 ease-out opacity-0"
        style={{ willChange: 'transform, left, top' }}
      />
      <div
        ref={ringRef}
        className="fixed rounded-full pointer-events-none z-50 transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300 flex items-center justify-center font-bold text-[8px] tracking-widest uppercase opacity-0"
        style={{
          width: '20px',
          height: '20px',
          border: '1px solid rgba(34, 211, 238, 0.4)',
          willChange: 'left, top, width, height, background-color, border-color'
        }}
      />
    </>
  );
}

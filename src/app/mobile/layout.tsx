"use client";

import { useEffect } from 'react';
import './mobile.css';

export default function MobileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Prevent touch events on fixed bottom bars from triggering navigation
    const handleTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement;
      
      // Check if the touch event is on or within a fixed bottom bar
      // but not on an interactive element like a button
      if (
        target.closest('.fixed.bottom-0') && 
        !target.closest('button') && 
        !target.closest('a') && 
        !target.closest('input') &&
        !target.closest('[role="button"]')
      ) {
        // This prevents the event from accidentally triggering navigation
        e.stopPropagation();
      }
    };

    document.addEventListener('touchstart', handleTouchStart, { passive: false });
    
    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
    };
  }, []);

  return (
    <>
      <div className="mobile-container overflow-x-hidden">
        {children}
      </div>
    </>
  );
} 
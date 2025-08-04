"use client";

import { useEffect } from 'react';
import './mobile.css';

export default function MobileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Add iOS Safari specific viewport handling
    const setViewportForIOS = () => {
      const viewport = document.querySelector('meta[name="viewport"]');
      if (viewport) {
        // iOS Safari specific viewport settings
        viewport.setAttribute('content', 
          'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover, shrink-to-fit=no'
        );
      }
    };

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

    // iOS Safari specific fixes
    const handleIOSViewport = () => {
      // Fix for iOS Safari 100vh issue
      const setVH = () => {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
      };

      setVH();
      window.addEventListener('resize', setVH);
      window.addEventListener('orientationchange', setVH);

      return () => {
        window.removeEventListener('resize', setVH);
        window.removeEventListener('orientationchange', setVH);
      };
    };

    setViewportForIOS();
    const cleanupVH = handleIOSViewport();
    document.addEventListener('touchstart', handleTouchStart, { passive: false });
    
    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      cleanupVH();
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
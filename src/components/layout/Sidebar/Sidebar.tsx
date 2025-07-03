'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { SidebarProps } from './Sidebar.types';
import { sidebarStyles } from './Sidebar.styles';

const Sidebar: React.FC<SidebarProps> = ({ links, isSidebarOpen, onClose }) => {
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    }

    if (isSidebarOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSidebarOpen, onClose]);

  if (!isSidebarOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in">
      {/* Overlay background */}
      <div className="absolute inset-0 bg-black bg-opacity-50" />

      {/* Sidebar itself */}
      <div
        ref={sidebarRef}
        className={`${sidebarStyles.sidebar} relative z-50 bg-white w-64 h-full shadow-lg`}
      >
        <div className={sidebarStyles.sidebarContent}>
          <h2 className={sidebarStyles.sidebarTitle}>Menu</h2>
          <nav className={sidebarStyles.nav}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`${sidebarStyles.link} ${
                  link.isActive ? sidebarStyles.activeLink : ''
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

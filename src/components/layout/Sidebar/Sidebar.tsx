'use client';

import React from 'react';
import Link from 'next/link';
import { SidebarProps } from './Sidebar.types';
import { sidebarStyles } from './Sidebar.styles';

const Sidebar: React.FC<SidebarProps> = ({ links, isSidebarOpen }) => {
  return (
    <div className={`${sidebarStyles.sidebar} ${isSidebarOpen ? '' : 'hidden'}`}>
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
  );
};

export default Sidebar;

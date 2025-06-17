import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { SidebarProps, SidebarItem } from './Sidebar.types';
import { sidebarStyles } from './Sidebar.styles';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/outline';

const Sidebar: React.FC<SidebarProps> = ({
  items,
  isCollapsed = false,
  onToggle,
  activePath,
  isMobile = false
}) => {
  const router = useRouter();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const toggleItem = (itemName: string) => {
    setExpandedItems((prev) =>
      prev.includes(itemName)
        ? prev.filter((name) => name !== itemName)
        : [...prev, itemName]
    );
  };

  const renderItem = (item: SidebarItem, isChild = false) => {
    const isActive = activePath === item.href || router.pathname === item.href;
    const isExpanded = expandedItems.includes(item.name);

    return (
      <div key={item.name}>
        <Link
          href={item.href}
          className={`${sidebarStyles.item} ${
            isActive ? sidebarStyles.activeItem : sidebarStyles.inactiveItem
          } ${isChild ? sidebarStyles.children : ''}`}
          onClick={() => item.children && toggleItem(item.name)}
        >
          <div
            className={`${sidebarStyles.icon} ${
              isActive ? sidebarStyles.activeIcon : sidebarStyles.inactiveIcon
            }`}
          >
            {item.icon}
          </div>
          {!isCollapsed && (
            <>
              <span>{item.name}</span>
              {item.children && (
                <ChevronRightIcon
                  className={`ml-auto h-5 w-5 transform transition-transform ${
                    isExpanded ? 'rotate-90' : ''
                  }`}
                />
              )}
            </>
          )}
        </Link>

        {item.children && isExpanded && !isCollapsed && (
          <div className={sidebarStyles.children}>
            {item.children.map((child) => renderItem(child, true))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {isMobile && (
        <div
          className={sidebarStyles.mobileOverlay}
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      <div
        className={`${sidebarStyles.container} ${
          isCollapsed ? sidebarStyles.collapsed : sidebarStyles.expanded
        } ${isMobile ? sidebarStyles.mobile : ''}`}
      >
        <div className={sidebarStyles.content}>
          <div className={sidebarStyles.header}>
            {!isCollapsed && <h1 className={sidebarStyles.title}>Menu</h1>}
            <button
              onClick={onToggle}
              className={sidebarStyles.toggleButton}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <ChevronRightIcon className="h-6 w-6" />
              ) : (
                <ChevronLeftIcon className="h-6 w-6" />
              )}
            </button>
          </div>

          <nav className={sidebarStyles.nav}>
            <div className={sidebarStyles.items}>
              {items.map((item) => renderItem(item))}
            </div>
          </nav>
        </div>
      </div>
    </>
  );
};

export default Sidebar; 
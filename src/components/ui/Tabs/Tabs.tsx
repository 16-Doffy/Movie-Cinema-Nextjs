import React from 'react';
import { TabsProps } from './Tabs.types';
import { tabsStyles } from './Tabs.styles';

const Tabs: React.FC<TabsProps> = ({
  items,
  activeTab,
  onChange,
  className = ''
}) => {
  const baseClassName = tabsStyles.base;

  const tabsClassName = [
    baseClassName,
    className
  ].join(' ');

  return (
    <div>
      <div className={tabsClassName}>
        <nav className={tabsStyles.list}>
          {items.map((item) => {
            const isActive = item.id === activeTab;
            const tabClassName = [
              tabsStyles.tab,
              isActive ? tabsStyles.activeTab : tabsStyles.inactiveTab,
              item.disabled ? tabsStyles.disabledTab : ''
            ].join(' ');

            return (
              <button
                key={item.id}
                className={tabClassName}
                onClick={() => !item.disabled && onChange(item.id)}
                disabled={item.disabled}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
      <div className={tabsStyles.content}>
        {items.find((item) => item.id === activeTab)?.content}
      </div>
    </div>
  );
};

export default Tabs; 
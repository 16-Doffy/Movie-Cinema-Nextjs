import React from 'react';
import Link from 'next/link';
import { BreadcrumbProps } from './Breadcrumb.types';
import { breadcrumbStyles } from './Breadcrumb.styles';
import { ChevronRightIcon } from '@heroicons/react/outline';

const Breadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  className = ''
}) => {
  const baseClassName = breadcrumbStyles.base;

  const breadcrumbClassName = [
    baseClassName,
    className
  ].join(' ');

  return (
    <nav className={breadcrumbClassName}>
      <ol className="flex">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={index} className={breadcrumbStyles.item}>
              {item.href && !isLast ? (
                <Link href={item.href} className={breadcrumbStyles.link}>
                  {item.label}
                </Link>
              ) : (
                <span className={breadcrumbStyles.current}>{item.label}</span>
              )}
              {!isLast && (
                <ChevronRightIcon className={breadcrumbStyles.separator} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumb; 
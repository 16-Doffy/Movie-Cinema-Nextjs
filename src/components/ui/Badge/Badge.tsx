import React from 'react';
import { BadgeProps } from './Badge.types';
import { badgeStyles } from './Badge.styles';

const Badge: React.FC<BadgeProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  className = ''
}) => {
  const baseClassName = badgeStyles.base;
  const variantClassName = badgeStyles.variants[variant];
  const sizeClassName = badgeStyles.sizes[size];

  const badgeClassName = [
    baseClassName,
    variantClassName,
    sizeClassName,
    className
  ].join(' ');

  return <span className={badgeClassName}>{children}</span>;
};

export default Badge; 
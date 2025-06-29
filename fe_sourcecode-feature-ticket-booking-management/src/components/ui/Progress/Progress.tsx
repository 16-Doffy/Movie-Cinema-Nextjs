import React from 'react';
import { ProgressProps } from './Progress.types';
import { progressStyles } from './Progress.styles';

const Progress: React.FC<ProgressProps> = ({
  value,
  max = 100,
  variant = 'primary',
  size = 'md',
  showLabel = false,
  className = ''
}) => {
  const baseClassName = progressStyles.base;
  const sizeClassName = progressStyles.sizes[size];
  const variantClassName = progressStyles.variants[variant];

  const progressClassName = [
    baseClassName,
    sizeClassName,
    className
  ].join(' ');

  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={progressStyles.wrapper}>
      {showLabel && (
        <div className={progressStyles.label}>
          {percentage.toFixed(0)}%
        </div>
      )}
      <div className={progressClassName}>
        <div
          className={variantClassName}
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={max}
        />
      </div>
    </div>
  );
};

export default Progress; 
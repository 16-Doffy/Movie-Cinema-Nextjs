import React from 'react';
import { SkeletonProps } from './Skeleton.types';
import { skeletonStyles } from './Skeleton.styles';

const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'text',
  size = 'md',
  width,
  height,
  className = ''
}) => {
  const baseClassName = skeletonStyles.base;
  const variantClassName = skeletonStyles.variants[variant];
  const sizeClassName = skeletonStyles.sizes[size];

  const skeletonClassName = [
    baseClassName,
    variantClassName,
    sizeClassName,
    className
  ].join(' ');

  const style = {
    width: width || '100%',
    height: height || undefined
  };

  return <div className={skeletonClassName} style={style} />;
};

export default Skeleton; 
import React, { useState } from 'react';
import { TooltipProps } from './Tooltip.types';
import { tooltipStyles } from './Tooltip.styles';

const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  position = 'top',
  className = ''
}) => {
  const [isVisible, setIsVisible] = useState(false);

  const baseClassName = tooltipStyles.base;
  const positionClassName = tooltipStyles.positions[position];
  const arrowClassName = [
    tooltipStyles.arrow,
    tooltipStyles.arrowPositions[position]
  ].join(' ');

  const tooltipClassName = [
    baseClassName,
    positionClassName,
    className
  ].join(' ');

  return (
    <div
      className={tooltipStyles.wrapper}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div className={tooltipClassName}>
          {content}
          <div className={arrowClassName} />
        </div>
      )}
    </div>
  );
};

export default Tooltip; 
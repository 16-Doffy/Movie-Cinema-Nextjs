import React from 'react';
import { CardProps } from './Card.types';
import { cardStyles } from './Card.styles';

const Card: React.FC<CardProps> = ({
  title,
  children,
  footer,
  className = ''
}) => {
  const baseClassName = cardStyles.base;

  const cardClassName = [
    baseClassName,
    className
  ].join(' ');

  return (
    <div className={cardClassName}>
      {title && (
        <div className={cardStyles.header}>
          <h3 className={cardStyles.title}>{title}</h3>
        </div>
      )}
      <div className={cardStyles.body}>{children}</div>
      {footer && <div className={cardStyles.footer}>{footer}</div>}
    </div>
  );
};

export default Card; 
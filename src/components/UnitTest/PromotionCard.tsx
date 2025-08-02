import React from 'react';

interface PromotionCardProps {
  title: string;
  discount: number;
  onEdit: () => void;
  onDelete: () => void;
}

const PromotionCard: React.FC<PromotionCardProps> = ({ 
  title, 
  discount, 
  onEdit, 
  onDelete 
}) => {
  return (
    <div data-testid="promotion-card">
      <h2>{title}</h2>
      <p>Discount: {discount}%</p>
    </div>
  );
};

export default PromotionCard; 
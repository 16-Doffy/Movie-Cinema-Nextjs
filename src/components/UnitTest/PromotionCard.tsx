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
    <div data-testid="promotion-card" className="promotion-card">
      <h2 data-testid="promotion-title">{title}</h2>
      <p data-testid="promotion-discount">Discount: {discount}%</p>
      
      <div className="promotion-actions">
        <button 
          data-testid="edit-promotion-btn"
          onClick={onEdit}
          className="edit-btn"
        >
          Edit
        </button>
        <button 
          data-testid="delete-promotion-btn"
          onClick={onDelete}
          className="delete-btn"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default PromotionCard; 
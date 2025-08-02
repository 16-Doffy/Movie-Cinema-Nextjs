import React from 'react';
import { render, screen } from '@testing-library/react';
import PromotionCard from '../src/components/UnitTest/PromotionCard';

describe('PromotionCard', () => {
  it('should render promotion information', () => {
    render(
      <PromotionCard
        title="Test Promotion"
        discount={20}
        onEdit={() => {}}
        onDelete={() => {}}
      />
    );
    expect(screen.getByText('Test Promotion')).toBeInTheDocument();
    expect(screen.getByText('Discount: 20%')).toBeInTheDocument();
  });
}); 
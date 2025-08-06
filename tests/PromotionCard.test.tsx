import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PromotionCard from '../src/components/UnitTest/PromotionCard';

// Mock toast for testing
jest.mock('react-hot-toast', () => ({
  success: jest.fn(),
  error: jest.fn(),
}));

describe('PromotionCard', () => {
  const mockPromotion = {
    title: "Test Promotion",
    discount: 20
  };

  const mockOnEdit = jest.fn();
  const mockOnDelete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render promotion information correctly', () => {
      render(
        <PromotionCard
          {...mockPromotion}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      expect(screen.getByTestId('promotion-card')).toBeInTheDocument();
      expect(screen.getByTestId('promotion-title')).toHaveTextContent('Test Promotion');
      expect(screen.getByTestId('promotion-discount')).toHaveTextContent('Discount: 20%');
    });

    it('should render different discount values correctly', () => {
      render(
        <PromotionCard
          title="Another Promotion"
          discount={15}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      expect(screen.getByTestId('promotion-title')).toHaveTextContent('Another Promotion');
      expect(screen.getByTestId('promotion-discount')).toHaveTextContent('Discount: 15%');
    });
  });

  describe('User Interactions', () => {
    it('should call onEdit when edit button is clicked', async () => {
      const user = userEvent.setup();
      
      render(
        <PromotionCard
          {...mockPromotion}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      const editButton = screen.getByTestId('edit-promotion-btn');
      await user.click(editButton);

      expect(mockOnEdit).toHaveBeenCalledTimes(1);
    });

    it('should call onDelete when delete button is clicked', async () => {
      const user = userEvent.setup();
      
      render(
        <PromotionCard
          {...mockPromotion}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      const deleteButton = screen.getByTestId('delete-promotion-btn');
      await user.click(deleteButton);

      expect(mockOnDelete).toHaveBeenCalledTimes(1);
    });

    it('should render both edit and delete buttons', () => {
      render(
        <PromotionCard
          {...mockPromotion}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      expect(screen.getByTestId('edit-promotion-btn')).toBeInTheDocument();
      expect(screen.getByTestId('delete-promotion-btn')).toBeInTheDocument();
      expect(screen.getByTestId('edit-promotion-btn')).toHaveTextContent('Edit');
      expect(screen.getByTestId('delete-promotion-btn')).toHaveTextContent('Delete');
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero discount', () => {
      render(
        <PromotionCard
          title="Free Promotion"
          discount={0}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      expect(screen.getByTestId('promotion-title')).toHaveTextContent('Free Promotion');
      expect(screen.getByTestId('promotion-discount')).toHaveTextContent('Discount: 0%');
    });

    it('should handle large discount values', () => {
      render(
        <PromotionCard
          title="Big Discount"
          discount={100}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      expect(screen.getByTestId('promotion-title')).toHaveTextContent('Big Discount');
      expect(screen.getByTestId('promotion-discount')).toHaveTextContent('Discount: 100%');
    });

    it('should handle empty title', () => {
      render(
        <PromotionCard
          title=""
          discount={25}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      expect(screen.getByTestId('promotion-title')).toHaveTextContent('');
      expect(screen.getByTestId('promotion-discount')).toHaveTextContent('Discount: 25%');
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading structure', () => {
      render(
        <PromotionCard
          {...mockPromotion}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      const heading = screen.getByRole('heading', { level: 2 });
      expect(heading).toHaveTextContent('Test Promotion');
    });

    it('should have proper test IDs', () => {
      render(
        <PromotionCard
          {...mockPromotion}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      expect(screen.getByTestId('promotion-card')).toBeInTheDocument();
      expect(screen.getByTestId('promotion-title')).toBeInTheDocument();
      expect(screen.getByTestId('promotion-discount')).toBeInTheDocument();
      expect(screen.getByTestId('edit-promotion-btn')).toBeInTheDocument();
      expect(screen.getByTestId('delete-promotion-btn')).toBeInTheDocument();
    });

    it('should have clickable buttons', () => {
      render(
        <PromotionCard
          {...mockPromotion}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      const editButton = screen.getByTestId('edit-promotion-btn');
      const deleteButton = screen.getByTestId('delete-promotion-btn');

      expect(editButton).not.toBeDisabled();
      expect(deleteButton).not.toBeDisabled();
    });
  });
}); 
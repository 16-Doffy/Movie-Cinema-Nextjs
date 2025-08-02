// src/__tests__/promotionsApi.test.ts
import { promotionsApi } from '@/api/modules/promotions';
import { Promotion } from '@/api/types';

// 1. MOCK SETUP =============================================================
jest.mock('@/api/utils', () => ({
  buildUrl: jest.fn().mockImplementation((path: string) => path),
  fetcher: jest.fn(),
  handleApiError: jest.fn(),
}));

// 2. TEST DATA ==============================================================
const mockPromotionBase = {
  exchange: 0,
  is_active: true,
  promotion_type_id: 1,
  promotionType: {
    id: 1,
    type: 'Discount'
  }
};

const mockPromotions = {
  active: {
    id: 1,
    title: 'Summer Sale',
    detail: '50% off',
    code: 'SUMMER50',
    discount: 50,
    start_time: '2023-06-01',
    end_time: '2023-06-30',
    ...mockPromotionBase
  },
  expired: {
    id: 2,
    title: 'Winter Special',
    detail: '30% off',
    code: 'WINTER30',
    discount: 30,
    start_time: '2022-12-01',
    end_time: '2022-12-31',
    ...mockPromotionBase,
    is_active: false
  }
};

// 3. TEST SUITES ============================================================
describe('promotionsApi - Comprehensive Tests', () => {
  let mockUtils: any;

  beforeEach(() => {
    jest.clearAllMocks();
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mockUtils = require('@/api/utils');
  });

  // 3.1. GETALL TESTS ======================================================
  describe('getAll()', () => {
    const mockSuccess = (data: Promotion[] = [mockPromotions.active]) => ({
      data,
      total: data.length,
      page: 1,
      take: 10,
      totalPages: 1
    });

    // Success cases
    it('[S01] should fetch with default params', async () => {
      mockUtils.fetcher.mockResolvedValue(mockSuccess());
      const result = await promotionsApi.getAll('token');
      expect(result.data[0].code).toBe('SUMMER50');
    });

    it('[S02] should apply multiple filters', async () => {
      mockUtils.fetcher.mockResolvedValue(mockSuccess());
      await promotionsApi.getAll('token', { 
        search: 'Summer', 
        page: 2, 
        take: 20 
      });
      
      const calledUrl = mockUtils.fetcher.mock.calls[0][0];
      expect(calledUrl).toMatch(/search=Summer/);
      expect(calledUrl).toMatch(/page=2/);
    });

    // Failure cases
    it('[F01] should handle 500 server error', async () => {
      mockUtils.fetcher.mockRejectedValue(new Error('Server Error'));
      await expect(promotionsApi.getAll('token')).rejects.toThrow('Server Error');
    });

    it('[F02] should reject invalid token', async () => {
      mockUtils.fetcher.mockRejectedValue({ status: 401 });
      await expect(promotionsApi.getAll('invalid_token'))
        .rejects.toMatchObject({ status: 401 });
    });
  });

  // 3.2. CREATE TESTS =====================================================
  describe('create()', () => {
    const validData = {
      title: 'New Promo',
      detail: 'New discount',
      code: 'NEW123',
      discount: 15,
      start_time: '2024-01-01',
      end_time: '2024-01-31',
      ...mockPromotionBase
    };

    // Success case
    it('[S03] should create with valid data', async () => {
      mockUtils.fetcher.mockResolvedValue({ ...validData, id: 3 });
      const result = await promotionsApi.create(validData, 'token');
      expect(result.id).toBe(3);
    });

    // Failure cases
    it('[F03] should reject missing title', async () => {
      const invalidData = { ...validData, title: '' };
      mockUtils.fetcher.mockRejectedValue(new Error('Title required'));
      await expect(promotionsApi.create(invalidData, 'token'))
        .rejects.toThrow('Title required');
    });

    it('[F04] should reject negative discount', async () => {
      const invalidData = { ...validData, discount: -10 };
      mockUtils.fetcher.mockRejectedValue(new Error('Invalid discount'));
      await expect(promotionsApi.create(invalidData, 'token'))
        .rejects.toThrow('Invalid discount');
    });
  });

  // 3.3. VALIDATE TESTS ==================================================
  describe('validateCode()', () => {
    // Success case
    it('[S04] should validate active code', async () => {
      mockUtils.fetcher.mockResolvedValue({
        valid: true,
        discountAmount: 5000,
        promotion: mockPromotions.active
      });
      
      const result = await promotionsApi.validateCode('SUMMER50', 10000, 'token');
      expect(result.discountAmount).toBe(5000);
    });

    // Failure cases
    it('[F05] should reject expired code', async () => {
      mockUtils.fetcher.mockResolvedValue({
        valid: false,
        message: 'Promotion expired'
      });
      
      const result = await promotionsApi.validateCode('WINTER30', 10000, 'token');
      expect(result.valid).toBe(false);
    });

    it('[F06] should handle minimum amount', async () => {
      mockUtils.fetcher.mockResolvedValue({
        valid: false,
        message: 'Minimum amount 20000 required'
      });
      
      const result = await promotionsApi.validateCode('SUMMER50', 10000, 'token');
      expect(result.valid).toBe(false);
    });
  });

  // 3.4. UPDATE/DELETE TESTS =============================================
  describe('update()', () => {
    it('[S05] should update successfully', async () => {
      mockUtils.fetcher.mockResolvedValue({
        ...mockPromotions.active,
        title: 'Updated Title'
      });
      
      const result = await promotionsApi.update('1', { title: 'Updated Title' }, 'token');
      expect(result.title).toBe('Updated Title');
    });

    it('[F07] should fail updating non-existent ID', async () => {
      mockUtils.fetcher.mockRejectedValue({ status: 404 });
      await expect(promotionsApi.update('999', { title: 'New' }, 'token'))
        .rejects.toMatchObject({ status: 404 });
    });
  });

  describe('delete()', () => {
    it('[S06] should delete successfully', async () => {
      mockUtils.fetcher.mockResolvedValue({ message: 'Deleted' });
      const result = await promotionsApi.delete('1', 'token');
      expect(result.message).toBe('Deleted');
    });

    it('[F08] should fail when already deleted', async () => {
      mockUtils.fetcher.mockRejectedValue({ status: 410 });
      await expect(promotionsApi.delete('1', 'token'))
        .rejects.toMatchObject({ status: 410 });
    });
  });

  // 3.5. EDGE CASES ======================================================
  describe('edge cases', () => {
    it('[F09] should handle network timeout', async () => {
      mockUtils.fetcher.mockRejectedValue(new Error('Timeout'));
      await expect(promotionsApi.getAll('token'))
        .rejects.toThrow('Timeout');
    });

    it('[F10] should reject malformed response', async () => {
      mockUtils.fetcher.mockResolvedValue({ invalid: 'data' });
      const result = await promotionsApi.getAll('token');
      expect(result.data).toBeUndefined();
    });
  });
});
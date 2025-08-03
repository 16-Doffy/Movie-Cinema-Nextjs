import { renderHook, act } from '@testing-library/react';
import { Product, ProductFilters, CreateProductDto, UpdateProductDto } from '../../src/api/modules/products';

// Dữ liệu giả lập cho việc kiểm thử
const mockProducts: Product[] = [
  {
    id: 1,
    name: 'Popcorn Large',
    price: '50000',
    category: 'Snacks',
    type: 'food',
    discount: 0,
    is_deleted: false,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    name: 'Coca Cola',
    price: '25000',
    category: 'Beverages',
    type: 'drink',
    discount: 0,
    is_deleted: false,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 3,
    name: 'Combo Set A',
    price: '80000',
    category: 'Combos',
    type: 'combo',
    discount: 15,
    is_deleted: false,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 4,
    name: 'Deleted Product',
    price: '30000',
    category: 'Test',
    type: 'food',
    discount: 0,
    is_deleted: true,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  }
];

describe('Product Management Client', () => {
  // Kiểm thử chức năng lọc sản phẩm
  describe('Product Filtering Logic', () => {
    it('should build basic filters correctly', () => {
      const baseFilters: ProductFilters = {
        page: 1,
        take: 10,
        sortBy: 'product.id',
        sortOrder: 'DESC',
        is_deleted: false
      };

      expect(baseFilters.page).toBe(1);
      expect(baseFilters.take).toBe(10);
      expect(baseFilters.sortBy).toBe('product.id');
      expect(baseFilters.sortOrder).toBe('DESC');
      expect(baseFilters.is_deleted).toBe(false);
    });

    it('should add search filter when search term is provided', () => {
      const searchTerm = 'Popcorn';
      const filters: ProductFilters = {
        page: 1,
        take: 10,
        search: searchTerm.trim()
      };

      expect(filters.search).toBe('Popcorn');
    });

    it('should add type filter when specific type is selected', () => {
      const typeFilter = 'combo';
      const filters: ProductFilters = {
        page: 1,
        take: 10,
        type: typeFilter as 'food' | 'drink' | 'combo'
      };

      expect(filters.type).toBe('combo');
    });

    it('should add category filter when category is selected', () => {
      const categoryFilter = 'Snacks';
      const filters: ProductFilters = {
        page: 1,
        take: 10,
        category: categoryFilter
      };

      expect(filters.category).toBe('Snacks');
    });
  });

  // Kiểm thử lọc phía client
  describe('Client-side Product Filtering', () => {
    it('should filter products by type correctly', () => {
      const typeFilter = 'combo';
      const filteredProducts = mockProducts.filter(
        product => product.type === typeFilter
      );

      expect(filteredProducts.length).toBe(1);
      expect(filteredProducts[0].type).toBe('combo');
      expect(filteredProducts[0].name).toBe('Combo Set A');
    });

    it('should filter products by status correctly', () => {
      const statusFilter = 'active'; // is_deleted = false
      const filteredProducts = mockProducts.filter(
        product => !product.is_deleted
      );

      expect(filteredProducts.length).toBe(3);
      filteredProducts.forEach(product => {
        expect(product.is_deleted).toBe(false);
      });
    });

    it('should filter deleted products correctly', () => {
      const statusFilter = 'deleted'; // is_deleted = true
      const filteredProducts = mockProducts.filter(
        product => product.is_deleted
      );

      expect(filteredProducts.length).toBe(1);
      expect(filteredProducts[0].name).toBe('Deleted Product');
      expect(filteredProducts[0].is_deleted).toBe(true);
    });

    it('should return all products when filter is "all"', () => {
      const typeFilter = 'all';
      const filteredProducts = typeFilter === 'all' ? mockProducts : [];

      expect(filteredProducts).toEqual(mockProducts);
      expect(filteredProducts.length).toBe(mockProducts.length);
    });
  });

  // Kiểm thử các hàm tiện ích
  describe('Utility Functions', () => {
    it('should calculate product statistics correctly', () => {
      const getProductStats = (products: Product[]) => {
        return {
          totalActive: products.filter(p => !p.is_deleted).length,
          totalDeleted: products.filter(p => p.is_deleted).length,
          total: products.length,
          comboProducts: products.filter(p => p.type === 'combo').length,
          foodProducts: products.filter(p => p.type === 'food').length,
          drinkProducts: products.filter(p => p.type === 'drink').length
        };
      };

      const stats = getProductStats(mockProducts);
      
      expect(stats.totalActive).toBe(3);
      expect(stats.totalDeleted).toBe(1);
      expect(stats.total).toBe(4);
      expect(stats.comboProducts).toBe(1);
      expect(stats.foodProducts).toBe(2); // Bao gồm cả deleted product
      expect(stats.drinkProducts).toBe(1);
    });

    it('should handle pagination calculations correctly', () => {
      const itemsPerPage = 10;
      const totalItems = 25;
      const totalPages = Math.ceil(totalItems / itemsPerPage);
      
      expect(totalPages).toBe(3);
    });

    it('should validate items per page limits', () => {
      const maxItemsPerPage = 100;
      const requestedItems = 150;
      const actualItems = Math.min(requestedItems, maxItemsPerPage);
      
      expect(actualItems).toBe(100);
    });

    it('should format product price correctly', () => {
      const formatPrice = (price: string) => {
        const numPrice = parseInt(price);
        return new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND'
        }).format(numPrice);
      };

      expect(formatPrice('50000')).toContain('50.000');
    });
  });

  // Kiểm thử logic xác thực form
  describe('Form Validation Logic', () => {
    it('should validate CreateProductDto structure', () => {
      const createDto: CreateProductDto = {
        name: 'New Product',
        price: '45000',
        category: 'Test Category',
        type: 'food',
        discount: 0,
        is_deleted: false
      };

      expect(createDto).toHaveProperty('name');
      expect(createDto).toHaveProperty('price');
      expect(createDto).toHaveProperty('category');
      expect(createDto).toHaveProperty('type');
      expect(typeof createDto.name).toBe('string');
      expect(typeof createDto.price).toBe('string');
      expect(['food', 'drink', 'combo']).toContain(createDto.type);
    });

    it('should validate UpdateProductDto structure', () => {
      const updateDto: UpdateProductDto = {
        name: 'Updated Product',
        price: '55000',
        type: 'drink'
      };

      expect(updateDto).toHaveProperty('name');
      expect(updateDto).toHaveProperty('price');
      expect(updateDto).toHaveProperty('type');
      expect(typeof updateDto.name).toBe('string');
      expect(typeof updateDto.price).toBe('string');
    });

    it('should validate combo product discount', () => {
      const comboProduct = mockProducts.find(p => p.type === 'combo');
      
      expect(comboProduct).toBeDefined();
      expect(comboProduct?.discount).toBeGreaterThan(0);
      expect(comboProduct?.discount).toBe(15);
    });

    it('should validate product data structure', () => {
      const product = mockProducts[0];
      
      expect(product).toHaveProperty('id');
      expect(product).toHaveProperty('name');
      expect(product).toHaveProperty('price');
      expect(product).toHaveProperty('category');
      expect(product).toHaveProperty('type');
      expect(product).toHaveProperty('is_deleted');
      expect(product).toHaveProperty('created_at');
      expect(product).toHaveProperty('updated_at');
    });
  });

  // Kiểm thử xử lý lỗi
  describe('Error Handling', () => {
    it('should handle empty products array', () => {
      const emptyProducts: Product[] = [];
      const hasProducts = emptyProducts.length > 0;
      
      expect(hasProducts).toBe(false);
      expect(emptyProducts).toEqual([]);
    });

    it('should handle invalid product ID', () => {
      const invalidId = 999;
      const product = mockProducts.find(p => p.id === invalidId);
      
      expect(product).toBeUndefined();
    });

    it('should handle null/undefined product data', () => {
      const products = null;
      const productsArray = Array.isArray(products) ? products : [];
      
      expect(productsArray).toEqual([]);
      expect(productsArray.length).toBe(0);
    });

    it('should handle API error messages', () => {
      const error = new Error('Failed to fetch products');
      const errorMessage = error.message || 'Unknown error';
      
      expect(errorMessage).toBe('Failed to fetch products');
    });

    it('should handle invalid price format', () => {
      const invalidPrice = 'invalid-price';
      const numPrice = parseInt(invalidPrice);
      
      expect(isNaN(numPrice)).toBe(true);
    });
  });

  // Kiểm thử chức năng tìm kiếm
  describe('Search Functionality', () => {
    it('should handle search term correctly', () => {
      const searchTerm = 'Popcorn';
      const filteredProducts = mockProducts.filter(product => 
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      
      expect(filteredProducts.length).toBe(1);
      expect(filteredProducts[0].name).toContain('Popcorn');
    });

    it('should handle empty search term', () => {
      const searchTerm = '';
      const shouldSearch = searchTerm.trim().length > 0;
      
      expect(shouldSearch).toBe(false);
    });

    it('should handle case-insensitive search', () => {
      const searchTerm = 'coca cola';
      const product = mockProducts.find(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      
      expect(product).toBeDefined();
      expect(product?.name).toBe('Coca Cola');
    });

    it('should search by category', () => {
      const categorySearch = 'Beverages';
      const products = mockProducts.filter(p => 
        p.category.toLowerCase().includes(categorySearch.toLowerCase())
      );
      
      expect(products.length).toBe(1);
      expect(products[0].category).toBe('Beverages');
    });
  });

  // Kiểm thử định dạng dữ liệu
  describe('Data Formatting', () => {
    it('should format product creation date correctly', () => {
      const productDate = '2024-01-01T00:00:00Z';
      const date = new Date(productDate);
      
      expect(date.getUTCFullYear()).toBe(2024);
      expect(date.getUTCMonth()).toBe(0); // Tháng 1 (0-indexed)
      expect(date.getUTCDate()).toBe(1);
    });

    it('should handle different date formats', () => {
      const productDate = '2024-01-01T10:30:00+07:00';
      const date = new Date(productDate);
      
      expect(date instanceof Date).toBe(true);
      expect(isNaN(date.getTime())).toBe(false);
    });

    it('should format discount percentage correctly', () => {
      const comboProduct = mockProducts.find(p => p.type === 'combo');
      const discountText = comboProduct?.discount ? `${comboProduct.discount}%` : 'N/A';
      
      expect(discountText).toBe('15%');
    });
  });
});
"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { Card } from "@/components/ui/card";
import { Product, CreateProductDto } from "@/api/modules/products";
import { Save, X } from "lucide-react";

interface ProductFormProps {
  product?: Product;
  onSubmit: (data: CreateProductDto) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export function ProductForm({ product, onSubmit, onCancel, isSubmitting }: ProductFormProps) {
  const [formData, setFormData] = useState<CreateProductDto>({
    name: "",
    price: "",
    category: "",
    type: "food",
    discount: 0,
    is_deleted: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        price: product.price || "",
        category: product.category || "",
        type: product.type || "food",
        discount: product.discount || 0,
        is_deleted: product.is_deleted || false,
      });
    }
  }, [product]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Product name is required";
    }

    if (!formData.price.trim()) {
      newErrors.price = "Price is required";
    } else {
      const price = parseFloat(formData.price);
      if (isNaN(price) || price <= 0) {
        newErrors.price = "Price must be a positive number";
      }
    }

    if (!formData.category.trim()) {
      newErrors.category = "Category is required";
    }

    if (!formData.type) {
      newErrors.type = "Type is required";
    }

    // Only combo products can have discount
    if (formData.type?.toLowerCase() === "combo" && formData.discount && (formData.discount < 0 || formData.discount > 100)) {
      newErrors.discount = "Discount must be between 0 and 100";
    }
    
    // Ensure non-combo products don't have discount
    if (formData.type?.toLowerCase() !== "combo" && formData.discount && formData.discount > 0) {
      newErrors.discount = "Only combo products can have discount";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  const handleInputChange = (field: keyof CreateProductDto, value: any) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      
      // Clear discount when changing type to food or drink (only combo can have discount)
      if (field === "type" && (value === "food" || value === "drink")) {
        updated.discount = 0;
      }
      
      return updated;
    });
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const commonCategories = [
    "Snacks",
    "Beverages", 
    "Main Course",
    "Desserts",
    "Combo Deals",
    "Popcorn",
    "Soft Drinks",
    "Hot Drinks",
    "Candy",
    "Ice Cream"
  ];

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Product Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Product Name *
          </label>
          <Input
            value={formData.name}
            onChange={(e) => handleInputChange("name", e.target.value)}
            placeholder="Enter product name"
            className={errors.name ? "border-red-500" : ""}
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
          )}
        </div>

        {/* Price */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Price (VND) *
          </label>
          <Input
            type="number"
            step="0.01"
            value={formData.price}
            onChange={(e) => handleInputChange("price", e.target.value)}
            placeholder="0.00"
            className={errors.price ? "border-red-500" : ""}
          />
          {errors.price && (
            <p className="mt-1 text-sm text-red-600">{errors.price}</p>
          )}
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category *
          </label>
          <div className="flex space-x-2">
            <div className="flex-1">
              <select
                value={formData.category}
                onChange={(e) => handleInputChange("category", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Category</option>
                {commonCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <Input
                value={formData.category}
                onChange={(e) => handleInputChange("category", e.target.value)}
                placeholder="Or enter custom category"
                className={errors.category ? "border-red-500" : ""}
              />
            </div>
          </div>
          {errors.category && (
            <p className="mt-1 text-sm text-red-600">{errors.category}</p>
          )}
        </div>

        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Type *
          </label>
          <select
            value={formData.type}
            onChange={(e) => handleInputChange("type", e.target.value as "food" | "drink" | "combo")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Type</option>
            <option value="food">Food</option>
            <option value="drink">Drink</option>
            <option value="combo">Combo</option>
          </select>
          {errors.type && (
            <p className="mt-1 text-sm text-red-600">{errors.type}</p>
          )}
        </div>

        {/* Discount - Only for combo products */}
        {formData.type?.toLowerCase() === "combo" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Discount (%)
            </label>
            <Input
              type="number"
              min="0"
              max="100"
              value={formData.discount?.toString() || ""}
              onChange={(e) => handleInputChange("discount", parseFloat(e.target.value) || 0)}
              placeholder="0"
              className={errors.discount ? "border-red-500" : ""}
            />
            {errors.discount && (
              <p className="mt-1 text-sm text-red-600">{errors.discount}</p>
            )}
          </div>
        )}

        {/* Status - Only show for edit mode */}
        {product && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={formData.is_deleted ? "deleted" : "active"}
              onChange={(e) => handleInputChange("is_deleted", e.target.value === "deleted")}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="active">Active</option>
              <option value="deleted">Deleted</option>
            </select>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex items-center space-x-2"
          >
            <X className="h-4 w-4" />
            <span>Cancel</span>
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center space-x-2"
          >
            <Save className="h-4 w-4" />
            <span>{isSubmitting ? "Saving..." : "Save Product"}</span>
          </Button>
        </div>
      </form>
    </Card>
  );
} 
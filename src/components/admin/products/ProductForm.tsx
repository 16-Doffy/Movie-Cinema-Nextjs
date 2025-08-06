"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Product, CreateProductDto } from "@/api/modules/products";
import {
  Save,
  X,
  Package,
  DollarSign,
  Tag,
  Layers,
  Percent,
} from "lucide-react";

interface ProductFormProps {
  product?: Product;
  onSubmit: (data: CreateProductDto) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export function ProductForm({
  product,
  onSubmit,
  onCancel,
  isSubmitting,
}: ProductFormProps) {
  const [formData, setFormData] = useState<CreateProductDto>({
    name: "",
    price: "",
    category: "food",
    discount: undefined,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        price: product.price || "",
        category: product.category || "food",
        discount: product.discount,
      });
    }
  }, [product]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = "Product name is required";
    }

    // Price validation
    if (!formData.price.trim()) {
      newErrors.price = "Price is required";
    } else {
      const price = parseFloat(formData.price);
      if (isNaN(price) || price <= 0) {
        newErrors.price = "Price must be a positive number";
      }
    }

    // Category validation
    if (!formData.category) {
      newErrors.category = "Category is required";
    }

    // Discount validation for combo products
    if (formData.category === "combo") {
      if (formData.discount === undefined || formData.discount === null) {
        newErrors.discount = "Combo products must have a discount";
      } else if (formData.discount < 0 || formData.discount > 100) {
        newErrors.discount = "Discount must be between 0 and 100%";
      }
    }

    // Clear discount for non-combo products
    if (
      formData.category !== "combo" &&
      formData.discount &&
      formData.discount > 0
    ) {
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
      // Prepare data for submission
      const submitData: CreateProductDto = {
        name: formData.name.trim(),
        price: formData.price,
        category: formData.category,
        discount: formData.category === "combo" ? formData.discount : undefined,
      };

      await onSubmit(submitData);
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  const handleInputChange = (field: keyof CreateProductDto, value: any) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };

      // Reset discount when category changes to non-combo
      if (field === "category" && value !== "combo") {
        updated.discount = undefined;
      }

      return updated;
    });

    // Clear field error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const categoryOptions = [
    { value: "food", label: "Food", description: "Snacks, meals, desserts" },
    {
      value: "drink",
      label: "Beverages",
      description: "Soft drinks, hot drinks",
    },
    {
      value: "combo",
      label: "Combo Deals",
      description: "Special package deals",
    },
  ];

  return (
    <div className="bg-background/95 backdrop-blur-sm border border-primary/20 shadow-xl shadow-primary/5 rounded-xl">
      <form onSubmit={handleSubmit} className="p-8 space-y-8">
        {/* Product Name */}
        <div className="space-y-3">
          <label className="flex items-center space-x-2 text-sm font-semibold text-foreground">
            <Package className="h-4 w-4 text-amber-400" />
            <span>Product Name *</span>
          </label>
          <Input
            value={formData.name}
            onChange={(e) => handleInputChange("name", e.target.value)}
            placeholder="Enter product name (e.g., Coca Cola, Popcorn Large)"
            className={`border-2 transition-all duration-200 ${
              errors.name
                ? "border-rose-500 focus:border-rose-400 focus:ring-rose-200/20"
                : "border-border focus:border-amber-500 focus:ring-amber-200/20"
            } rounded-xl px-4 py-3 bg-background text-foreground placeholder-muted-foreground`}
          />
          {errors.name && (
            <p className="text-sm text-rose-400 font-medium">{errors.name}</p>
          )}
        </div>

        {/* Price */}
        <div className="space-y-3">
          <label className="flex items-center space-x-2 text-sm font-semibold text-foreground">
            <DollarSign className="h-4 w-4 text-emerald-400" />
            <span>Price (VND) *</span>
          </label>
          <Input
            type="number"
            step="0.01"
            min="0"
            value={formData.price}
            onChange={(e) => handleInputChange("price", e.target.value)}
            placeholder="0.00"
            className={`border-2 transition-all duration-200 ${
              errors.price
                ? "border-rose-500 focus:border-rose-400 focus:ring-rose-200/20"
                : "border-border focus:border-amber-500 focus:ring-amber-200/20"
            } rounded-xl px-4 py-3 bg-background text-foreground placeholder-muted-foreground`}
          />
          {errors.price && (
            <p className="text-sm text-rose-400 font-medium">{errors.price}</p>
          )}
        </div>

        {/* Category Selection */}
        <div className="space-y-3">
          <label className="flex items-center space-x-2 text-sm font-semibold text-foreground">
            <Tag className="h-4 w-4 text-orange-400" />
            <span>Product Category *</span>
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {categoryOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleInputChange("category", option.value)}
                className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                  formData.category === option.value
                    ? "border-amber-500 bg-amber-500/10 text-amber-400"
                    : "border-border hover:border-muted-foreground bg-muted/30 text-muted-foreground hover:text-foreground"
                }`}
              >
                <div className="font-medium capitalize">{option.label}</div>
                <div className="text-xs opacity-75 mt-1">
                  {option.description}
                </div>
              </button>
            ))}
          </div>
          {errors.category && (
            <p className="text-sm text-rose-400 font-medium">
              {errors.category}
            </p>
          )}
        </div>

        {/* Discount - Only for combo products */}
        {formData.category === "combo" && (
          <div className="space-y-3 p-4 bg-purple-500/10 rounded-xl border border-purple-500/30">
            <label className="flex items-center space-x-2 text-sm font-semibold text-purple-400">
              <Percent className="h-4 w-4" />
              <span>Discount (%) *</span>
            </label>
            <Input
              type="number"
              min="0"
              max="100"
              value={formData.discount?.toString() || ""}
              onChange={(e) =>
                handleInputChange("discount", parseFloat(e.target.value) || 0)
              }
              placeholder="Enter discount percentage (0-100)"
              className={`border-2 transition-all duration-200 ${
                errors.discount
                  ? "border-rose-500 focus:border-rose-400 focus:ring-rose-200/20"
                  : "border-purple-500/50 focus:border-purple-400 focus:ring-purple-200/20"
              } rounded-xl px-4 py-3 bg-background text-foreground placeholder-muted-foreground`}
            />
            <p className="text-xs text-purple-300">
              Combo products must have a discount percentage between 0-100%
            </p>
            {errors.discount && (
              <p className="text-sm text-rose-400 font-medium">
                {errors.discount}
              </p>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end space-x-4 pt-6 border-t border-border">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-6 py-3 border-border text-muted-foreground hover:bg-muted/50 bg-muted/30 rounded-xl flex items-center space-x-2"
          >
            <X className="h-4 w-4" />
            <span>Cancel</span>
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-xl rounded-xl flex items-center space-x-2 transition-all duration-200"
          >
            <Save className="h-4 w-4" />
            <span>{isSubmitting ? "Saving..." : "Save Product"}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}

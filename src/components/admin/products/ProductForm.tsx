"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Product, CreateProductDto } from "@/api/modules/products";
import { Save, X, Package, DollarSign, Tag, Layers } from "lucide-react";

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
    discount: 0,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        price: product.price || "",
        category: product.category || "food",
        discount: product.discount || 0,
      });
    }
  }, [product]);

  // ...existing validation and handlers...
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

    if (!formData.category) {
      newErrors.category = "Category is required";
    }

    if (
      formData.category === "combo" &&
      formData.discount &&
      (formData.discount < 0 || formData.discount > 100)
    ) {
      newErrors.discount = "Discount must be between 0 and 100";
    }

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
      await onSubmit(formData);
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  const handleInputChange = (field: keyof CreateProductDto, value: any) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };

      if (field === "category" && (value === "food" || value === "drink")) {
        updated.discount = 0;
      }

      return updated;
    });

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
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
    "Ice Cream",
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
            placeholder="Enter product name"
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

        {/* Category */}
        <div className="space-y-3">
          <label className="flex items-center space-x-2 text-sm font-semibold text-foreground">
            <Tag className="h-4 w-4 text-orange-400" />
            <span>Category *</span>
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <select
              id="categorySelect"
              value={formData.category}
              onChange={(e) => handleInputChange("category", e.target.value)}
              className="w-full px-4 py-3 border-2 border-border rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200/20 transition-all duration-200 bg-background text-foreground"
            >
              <option value="" className="bg-background text-foreground">
                Select Category
              </option>
              {commonCategories.map((category) => (
                <option
                  key={category}
                  value={category}
                  className="bg-background text-foreground"
                >
                  {category}
                </option>
              ))}
            </select>
            <Input
              value={formData.category}
              onChange={(e) => handleInputChange("category", e.target.value)}
              placeholder="Or enter custom category"
              className={`border-2 transition-all duration-200 ${
                errors.category
                  ? "border-rose-500 focus:border-rose-400 focus:ring-rose-200/20"
                  : "border-border focus:border-amber-500 focus:ring-amber-200/20"
              } rounded-xl px-4 py-3 bg-background text-foreground placeholder-muted-foreground`}
            />
          </div>
          {errors.category && (
            <p className="text-sm text-rose-400 font-medium">
              {errors.category}
            </p>
          )}
        </div>

        {/* Product Type */}
        <div className="space-y-3">
          <label className="flex items-center space-x-2 text-sm font-semibold text-foreground">
            <Layers className="h-4 w-4 text-purple-400" />
            <span>Product Type *</span>
          </label>
          <div className="grid grid-cols-3 gap-3">
            {["food", "drink", "combo"].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => handleInputChange("category", type)}
                className={`p-4 rounded-xl border-2 transition-all duration-200 text-center font-medium capitalize ${
                  formData.category === type
                    ? "border-amber-500 bg-amber-500/10 text-amber-400"
                    : "border-border hover:border-muted-foreground bg-muted/30 text-muted-foreground hover:text-foreground"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
          {errors.category && (
            <p className="text-sm text-rose-400 font-medium">{errors.category}</p>
          )}
        </div>

        {/* Discount - Only for combo products */}
        {formData.category === "combo" && (
          <div className="space-y-3 p-4 bg-purple-500/10 rounded-xl border border-purple-500/30">
            <label className="flex items-center space-x-2 text-sm font-semibold text-purple-400">
              <span>Discount (%)</span>
            </label>
            <Input
              type="number"
              min="0"
              max="100"
              value={formData.discount?.toString() || ""}
              onChange={(e) =>
                handleInputChange("discount", parseFloat(e.target.value) || 0)
              }
              placeholder="0"
              className={`border-2 transition-all duration-200 ${
                errors.discount
                  ? "border-rose-500 focus:border-rose-400 focus:ring-rose-200/20"
                  : "border-purple-500/50 focus:border-purple-400 focus:ring-purple-200/20"
              } rounded-xl px-4 py-3 bg-background text-foreground placeholder-muted-foreground`}
            />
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

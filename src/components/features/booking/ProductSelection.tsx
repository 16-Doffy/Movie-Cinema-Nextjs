"use client";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, ShoppingCart, Coffee, Utensils, Package } from "lucide-react";

// 🎯 Discount Logic Functions (imported from Mobile)
const hasDiscount = (product: any) => {
  // Check both category and type for better compatibility
  const isCombo = product.category === "combo" || product.type === "combo";
  return isCombo && product.discount && product.discount > 0;
};

const calculateFinalPrice = (product: any) => {
  const originalPrice = parseFloat(product.price || "0");
  const isCombo = product.category === "combo" || product.type === "combo";
  if (isCombo && product.discount && product.discount > 0) {
    const discountAmount = (originalPrice * product.discount) / 100;
    return originalPrice - discountAmount;
  }
  return originalPrice;
};

// 💰 Simple Round UP Strategy (Business Safe)
const roundUpToNearest1000 = (price: number) => {
  return Math.ceil(price / 1000) * 1000;
};

const getDisplayPrice = (product: any) => {
  const finalPrice = calculateFinalPrice(product);
  const isCombo = product.category === "combo" || product.type === "combo";
  if (isCombo && product.discount && product.discount > 0) {
    // Always round UP to nearest 1000
    return roundUpToNearest1000(finalPrice);
  }
  return finalPrice;
};

interface ProductSelectionProps {
  products: any[];
  cart: any[];
  onAddToCart: (product: any) => void;
  onUpdateQuantity: (productId: string | number, quantity: number) => void;
  onBack: () => void;
  onNext: () => void;
}

export function ProductSelection({
  products,
  cart,
  onAddToCart,
  onUpdateQuantity,
  onBack,
  onNext,
}: ProductSelectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Use real products only
  const allProducts = products;

  const categories = ["all", ...Array.from(new Set(allProducts.map(p => p.category)))];
  
  const filteredProducts = selectedCategory === "all" 
    ? allProducts 
    : allProducts.filter(p => p.category === selectedCategory);

  const getProductQuantity = (productId: string | number) => {
    const cartItem = cart.find(item => item.id === productId && item.type === "product");
    return cartItem ? cartItem.quantity : 0;
  };

  const handleQuantityChange = (productId: string | number, newQuantity: number) => {
    if (newQuantity === 0) {
      onUpdateQuantity(productId, 0);
    } else {
      onUpdateQuantity(productId, newQuantity);
    }
  };

  // Get category icon
  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'combo': return <Package className="w-4 h-4" />;
      case 'food': case 'đồ ăn': return <Utensils className="w-4 h-4" />;
      case 'drink': case 'đồ uống': return <Coffee className="w-4 h-4" />;
      default: return <ShoppingCart className="w-4 h-4" />;
    }
  };

  const getCategoryName = (category: string) => {
    switch (category.toLowerCase()) {
      case 'all': return 'All';
      case 'combo': return 'Combo';
      case 'food': case 'đồ ăn': return 'Food';
      case 'drink': case 'đồ uống': return 'Drinks';
      default: return category;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-gray-900/50 to-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Select Food & Drinks</h2>
            <p className="text-gray-400">Enjoy your movie with delicious treats</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onBack} className="border-gray-600 hover:border-gray-500">
              Back
            </Button>
            <Button onClick={onNext} className="bg-red-600 hover:bg-red-700 text-white px-6">
              Continue
            </Button>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-3">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-200 ${
              selectedCategory === category
                ? "bg-red-600 text-white shadow-lg shadow-red-600/30"
                : "bg-gray-800/50 text-gray-300 hover:bg-gray-700/50 border border-gray-600/50"
            }`}
          >
            {getCategoryIcon(category)}
            <span className="font-medium">{getCategoryName(category)}</span>
          </button>
        ))}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map((product) => {
          const quantity = getProductQuantity(product.id);
          
          return (
            <Card key={product.id} className="group bg-gradient-to-br from-gray-900/70 to-gray-800/70 hover:from-gray-800/70 hover:to-gray-700/70 transition-all duration-300 border border-gray-700/50 hover:border-gray-600/50 hover:shadow-xl hover:shadow-black/20">
              <CardContent className="p-0 overflow-hidden">
                {/* Product Image */}
                <div className="relative aspect-square bg-gradient-to-br from-gray-700 to-gray-800 overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    {getCategoryIcon(product.category)}
                  </div>
                  {hasDiscount(product) && (
                    <div className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                      -{product.discount}%
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                
                {/* Product Info */}
                <div className="p-5 space-y-4">
                  {/* Name & Category */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge 
                        variant="secondary" 
                        className="bg-gray-700/50 text-gray-300 text-xs"
                      >
                        {getCategoryName(product.category)}
                      </Badge>
                    </div>
                    <h3 className="font-bold text-white text-lg leading-tight mb-2 group-hover:text-red-300 transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-gray-400 text-sm line-clamp-2">
                      {product.description}
                    </p>
                  </div>

                  {/* Price Section */}
                  <div className="space-y-2">
                    {hasDiscount(product) ? (
                      <div className="space-y-1">
                        <p className="text-gray-500 text-sm line-through">
                          {parseFloat(product.price).toLocaleString()} VNĐ
                        </p>
                        <div className="flex items-center justify-between">
                          <p className="text-green-400 font-bold text-xl">
                            {getDisplayPrice(product).toLocaleString()} VNĐ
                          </p>
                          <Badge variant="destructive" className="bg-green-600 hover:bg-green-700 text-xs">
                            Save {(parseFloat(product.price) - getDisplayPrice(product)).toLocaleString()} VND
                          </Badge>
                        </div>
                      </div>
                    ) : (
                      <p className="text-white font-bold text-xl">
                        {parseFloat(product.price).toLocaleString()} VNĐ
                      </p>
                    )}
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="pt-2">
                    {quantity === 0 ? (
                      <Button
                        onClick={() => onAddToCart(product)}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-3 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-red-600/30"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add to Cart
                      </Button>
                    ) : (
                      <div className="flex items-center gap-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleQuantityChange(product.id, quantity - 1)}
                          className="flex-shrink-0 border-gray-600 hover:border-red-500 hover:text-red-400"
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <div className="flex-1 text-center">
                          <span className="text-white font-bold text-lg">{quantity}</span>
                          <p className="text-gray-400 text-xs">in cart</p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleQuantityChange(product.id, quantity + 1)}
                          className="flex-shrink-0 border-gray-600 hover:border-green-500 hover:text-green-400"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredProducts.length === 0 && (
        <div className="text-center py-16">
          <div className="bg-gray-800/50 rounded-2xl p-8 max-w-md mx-auto border border-gray-700/50">
            <ShoppingCart className="w-16 h-16 text-gray-500 mx-auto mb-6" />
            <h3 className="text-xl font-bold text-white mb-2">No Products</h3>
            <p className="text-gray-400 mb-6">This category currently has no products available.</p>
            <Button 
              variant="outline" 
              onClick={() => setSelectedCategory("all")}
              className="border-gray-600 hover:border-gray-500"
            >
              View All Products
            </Button>
          </div>
        </div>
      )}
    </div>
  );
} 
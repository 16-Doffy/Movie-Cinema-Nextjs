"use client";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, ShoppingCart } from "lucide-react";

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

  const categories = ["all", ...Array.from(new Set(products.map(p => p.category)))];
  
  const filteredProducts = selectedCategory === "all" 
    ? products 
    : products.filter(p => p.category === selectedCategory);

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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Chọn Thức Ăn & Đồ Uống</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onBack}>
            Quay lại
          </Button>
          <Button onClick={onNext}>
            Tiếp tục
          </Button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <Button
            key={category}
            variant={selectedCategory === category ? "default" : "outline"}
            onClick={() => setSelectedCategory(category)}
            className="text-sm"
          >
            {category === "all" ? "Tất cả" : category}
          </Button>
        ))}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map((product) => {
          const quantity = getProductQuantity(product.id);
          
          return (
            <Card key={product.id} className="bg-gray-800/50 hover:bg-gray-700/50 transition-colors">
              <CardContent className="p-4">
                <div className="aspect-square bg-gray-700 rounded-lg mb-3"></div>
                <h3 className="font-semibold text-white mb-2">{product.name}</h3>
                <p className="text-gray-400 text-sm mb-2">{product.description}</p>
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="secondary">{product.category}</Badge>
                  <span className="text-white font-semibold">
                    {product.price.toLocaleString()} VNĐ
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  {quantity === 0 ? (
                    <Button
                      size="sm"
                      onClick={() => onAddToCart(product)}
                      className="w-full"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Thêm vào giỏ
                    </Button>
                  ) : (
                    <div className="flex items-center gap-2 w-full">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleQuantityChange(product.id, quantity - 1)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="text-white font-semibold flex-1 text-center">
                        {quantity}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleQuantityChange(product.id, quantity + 1)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-8">
          <ShoppingCart className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <p className="text-gray-400">Không có sản phẩm nào trong danh mục này</p>
        </div>
      )}
    </div>
  );
} 
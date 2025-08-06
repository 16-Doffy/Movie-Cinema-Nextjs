"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, Coffee, Utensils, Gift, Sparkles } from "lucide-react";
import type { Product } from "@/api/modules/products";
import { roundUpToNearest } from "@/utils/roundUtils";

interface RepayProductSelectionProps {
  products: Product[];
  loading: boolean;
  originalOrderExtras: Array<{
    product: { id: number; name: string; price: string; type: string };
    quantity: number;
  }>;
  onProductQuantityChange: (productId: number, quantity: number) => void;
  currentCart: Array<{
    type: "product" | "ticket";
    id: number | string;
    name: string;
    quantity: number;
    price: number;
  }>;
}

export const RepayProductSelection = ({
  products,
  loading,
  onProductQuantityChange,
  currentCart,
}: RepayProductSelectionProps) => {
  const formatVND = (amount: number) => {
    return amount.toLocaleString("vi-VN") + " đ";
  };

  const getCurrentQuantity = (productId: number) => {
    const cartItem = currentCart.find(
      (item) => item.type === "product" && item.id === productId
    );
    return cartItem?.quantity || 0;
  };

  const getProductPrice = (product: Product) => {
    const basePrice = parseFloat(product.price);
    if (
      product.category?.toLowerCase() === "combo" &&
      product.discount &&
      product.discount > 0
    ) {
      const discountRate = product.discount / 100;
      const discountedPrice = basePrice * (1 - discountRate);
      return roundUpToNearest(discountedPrice, 1000);
    }

    return basePrice;
  };

  // Get color scheme
  const getProductColorScheme = (category: string) => {
    if (category?.toLowerCase() === "combo")
      return {
        bg: "from-purple-500/15 to-indigo-600/15",
        border: "border-purple-500/30",
        text: "text-purple-300",
        button:
          "from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800",
      };

    if (category?.toLowerCase() === "drink")
      return {
        bg: "from-blue-500/15 to-cyan-600/15",
        border: "border-blue-500/30",
        text: "text-blue-300",
        button:
          "from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800",
      };

    return {
      bg: "from-orange-500/15 to-amber-600/15",
      border: "border-orange-500/30",
      text: "text-orange-300",
      button:
        "from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800",
    };
  };

  if (loading) {
    return (
      <Card className="p-6 border border-orange-500/20 backdrop-blur-xl shadow-2xl shadow-orange-500/10 rounded-3xl">
        <div className="text-center py-20">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-orange-300">Loading products...</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 border border-orange-500/20 backdrop-blur-xl shadow-2xl shadow-orange-500/10 rounded-3xl">
      <div className="space-y-6">
        {/* Drinks Section */}
        {products.filter((p) => p.category?.toLowerCase() === "drink").length >
          0 && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Coffee className="h-5 w-5 text-blue-400" />
              <h4 className="font-semibold text-blue-300">Beverages</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products
                .filter((p) => p.category?.toLowerCase() === "drink")
                .map((product) => {
                  const colors = getProductColorScheme(product.category || "");
                  const originalPrice = getProductPrice(product);
                  const currentQuantity = getCurrentQuantity(product.id);

                  return (
                    <Card
                      key={product.id}
                      className={`relative overflow-hidden p-4 border ${colors.border} transition-all duration-300 rounded-xl hover:shadow-xl hover:scale-105 group`}
                    >
                      {/* Background gradient overlay */}
                      <div
                        className={`absolute inset-0 bg-gradient-to-br ${colors.bg} opacity-50`}
                      />

                      {/* Content */}
                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex-1">
                            <h5 className="font-bold text-white text-base mb-2 leading-tight">
                              {product.name}
                            </h5>
                            <Badge
                              variant="outline"
                              className="bg-blue-500/20 text-blue-300 border-blue-500/40 text-xs font-medium"
                            >
                              {product.category}
                            </Badge>
                          </div>
                          {product.category?.toLowerCase() === "combo" &&
                            product.discount &&
                            product.discount > 0 && (
                              <Badge className="bg-green-500/90 text-white font-semibold shadow-lg">
                                <Sparkles className="h-3 w-3 mr-1" />
                                {product.discount}% OFF
                              </Badge>
                            )}
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <p
                              className={`text-xl font-bold ${colors.text} drop-shadow-sm`}
                            >
                              {formatVND(originalPrice)}
                            </p>
                            {product.category?.toLowerCase() === "combo" &&
                              product.discount &&
                              product.discount > 0 && (
                                <p className="text-sm text-gray-400 line-through">
                                  {formatVND(parseFloat(product.price))}
                                </p>
                              )}
                          </div>

                          <div className="flex items-center gap-2 bg-black/30 backdrop-blur-sm rounded-xl p-2 border border-white/10">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                onProductQuantityChange(
                                  product.id,
                                  currentQuantity - 1
                                )
                              }
                              className="w-8 h-8 p-0 hover:bg-orange-500/30 text-orange-300 hover:text-white transition-all duration-200"
                              disabled={currentQuantity <= 0}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>

                            <span className="text-white font-bold min-w-[2rem] text-center text-lg">
                              {currentQuantity}
                            </span>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                onProductQuantityChange(
                                  product.id,
                                  currentQuantity + 1
                                )
                              }
                              className="w-8 h-8 p-0 hover:bg-orange-500/30 text-orange-300 hover:text-white transition-all duration-200"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
            </div>
          </div>
        )}

        {/* Food Section */}
        {products.filter((p) => p.category?.toLowerCase() === "food").length >
          0 && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Utensils className="h-5 w-5 text-orange-400" />
              <h4 className="font-semibold text-orange-300">Food & Snacks</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products
                .filter((p) => p.category?.toLowerCase() === "food")
                .map((product) => {
                  const colors = getProductColorScheme(product.category || "");
                  const originalPrice = getProductPrice(product);
                  const currentQuantity = getCurrentQuantity(product.id);

                  return (
                    <Card
                      key={product.id}
                      className={`relative overflow-hidden p-4 border ${colors.border} transition-all duration-300 rounded-xl hover:shadow-xl hover:scale-105 group`}
                    >
                      {/* Background gradient overlay */}
                      <div
                        className={`absolute inset-0 bg-gradient-to-br ${colors.bg} opacity-50`}
                      />

                      {/* Content */}
                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex-1">
                            <h5 className="font-bold text-white text-base mb-2 leading-tight">
                              {product.name}
                            </h5>
                            <Badge
                              variant="outline"
                              className="bg-orange-500/20 text-orange-300 border-orange-500/40 text-xs font-medium"
                            >
                              {product.category}
                            </Badge>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <p
                              className={`text-xl font-bold ${colors.text} drop-shadow-sm`}
                            >
                              {formatVND(originalPrice)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 bg-black/30 backdrop-blur-sm rounded-xl p-2 border border-white/10">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                onProductQuantityChange(
                                  product.id,
                                  currentQuantity - 1
                                )
                              }
                              className="w-8 h-8 p-0 hover:bg-orange-500/30 text-orange-300 hover:text-white transition-all duration-200"
                              disabled={currentQuantity <= 0}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>

                            <span className="text-white font-bold min-w-[2rem] text-center text-lg">
                              {currentQuantity}
                            </span>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                onProductQuantityChange(
                                  product.id,
                                  currentQuantity + 1
                                )
                              }
                              className="w-8 h-8 p-0 hover:bg-orange-500/30 text-orange-300 hover:text-white transition-all duration-200"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
            </div>
          </div>
        )}

        {/* Combos Section */}
        {products.filter((p) => p.category?.toLowerCase() === "combo").length >
          0 && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Gift className="h-5 w-5 text-purple-400" />
              <h4 className="font-semibold text-purple-300">Combo Deals</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products
                .filter((p) => p.category?.toLowerCase() === "combo")
                .map((product) => {
                  const colors = getProductColorScheme(product.category || "");
                  const originalPrice = getProductPrice(product);
                  const currentQuantity = getCurrentQuantity(product.id);

                  return (
                    <Card
                      key={product.id}
                      className={`relative overflow-hidden p-4 border ${colors.border} transition-all duration-300 rounded-xl hover:shadow-xl hover:scale-105 group`}
                    >
                      {/* Background gradient overlay */}
                      <div
                        className={`absolute inset-0 bg-gradient-to-br ${colors.bg} opacity-50`}
                      />

                      {/* Content */}
                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex-1">
                            <h5 className="font-bold text-white text-base mb-2 leading-tight">
                              {product.name}
                            </h5>
                            <Badge
                              variant="outline"
                              className="bg-purple-500/20 text-purple-300 border-purple-500/40 text-xs font-medium"
                            >
                              {product.category}
                            </Badge>
                          </div>
                          {product.discount && product.discount > 0 && (
                            <Badge className="bg-green-500/90 text-green-100 font-medium shadow-lg">
                              <Sparkles className="h-3 w-3 mr-1" />
                              {product.discount}% OFF
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <p
                              className={`text-xl font-bold ${colors.text} drop-shadow-sm`}
                            >
                              {formatVND(originalPrice)}
                            </p>
                            {product.discount && product.discount > 0 && (
                              <p className="text-sm text-gray-400 line-through">
                                {formatVND(parseFloat(product.price))}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 bg-black/30 backdrop-blur-sm rounded-xl p-2 border border-white/10">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                onProductQuantityChange(
                                  product.id,
                                  currentQuantity - 1
                                )
                              }
                              className="w-8 h-8 p-0 hover:bg-orange-500/30 text-orange-300 hover:text-white transition-all duration-200"
                              disabled={currentQuantity <= 0}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>

                            <span className="text-white font-bold min-w-[2rem] text-center text-lg">
                              {currentQuantity}
                            </span>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                onProductQuantityChange(
                                  product.id,
                                  currentQuantity + 1
                                )
                              }
                              className="w-8 h-8 p-0 hover:bg-orange-500/30 text-orange-300 hover:text-white transition-all duration-200"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

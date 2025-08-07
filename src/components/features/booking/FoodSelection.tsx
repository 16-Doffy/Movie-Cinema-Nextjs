"use client";
import { ArrowLeft, ArrowRight, Plus, Minus, Coffee, Utensils, Package, ShoppingCart} from "lucide-react";

interface FoodSelectionProps {
  products: any[];
  cart: any[]; // Add cart prop to show selected products
  onProductAdd: (product: any) => void;
  onProductRemove: (productId: string) => void;
  onQuantityChange: (productId: string, quantity: number) => void;
  onBack: () => void;
  onNext: () => void;
  totalPrice?: number;
  discountAmount?: number;
  selectedPromotion?: any;
}

export const FoodSelection = ({
  products,
  cart = [], // Add cart with default empty array
  onProductAdd,
  onProductRemove,
  onQuantityChange,
  onBack,
  onNext,
  totalPrice = 0,
  discountAmount = 0,
  selectedPromotion,
}: FoodSelectionProps) => {
  // Log products để debug
  console.log("products in FoodSelection", products);
  if (!Array.isArray(products)) {
    console.error("[FoodSelection] products is not an array:", products);
    return (
      <div className="p-8 text-center text-red-500">
        Error: Unable to load product list. Please try again later.
      </div>
    );
  }

  const handleProductAdd = (product: any) => {
    onProductAdd(product);
  };

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      onProductRemove(productId);
    } else {
      onQuantityChange(productId, newQuantity);
    }
  };

  const getProductQuantity = (productId: string) => {
    const cartItem = cart.find(item => item.id === productId && item.type === "product");
    return cartItem ? cartItem.quantity : 0;
  };

  // 🎯 Discount Logic Functions (from ProductSelection)
  const hasDiscount = (product: any) => {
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

  // 💰 Round UP Strategy
  const roundUpToNearest1000 = (price: number) => {
    return Math.ceil(price / 1000) * 1000;
  };

  const getDisplayPrice = (product: any) => {
    const finalPrice = calculateFinalPrice(product);
    const isCombo = product.category === "combo" || product.type === "combo";
    if (isCombo && product.discount && product.discount > 0) {
      return roundUpToNearest1000(finalPrice);
    }
    return finalPrice;
  };

  // Get category icon
  const getCategoryIcon = (category: string, size: 'sm' | 'lg' = 'sm') => {
    const sizeClass = size === 'lg' ? 'w-12 h-12' : 'w-4 h-4';
    switch (category?.toLowerCase()) {
      case 'combo': return <Package className={sizeClass} />;
      case 'food': case 'đồ ăn': return <Utensils className={sizeClass} />;
      case 'drink': case 'đồ uống': return <Coffee className={sizeClass} />;
      default: return <ShoppingCart className={sizeClass} />;
    }
  };

  const getCategoryName = (category: string) => {
    switch (category?.toLowerCase()) {
      case 'combo': return 'Combo';
      case 'food': case 'đồ ăn': return 'Food';
      case 'drink': case 'đồ uống': return 'Drinks';
      default: return category || 'Other';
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
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-4 py-2 border border-gray-600 hover:border-gray-500 text-white rounded-xl transition-all duration-200"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <button
              onClick={onNext}
              className="flex items-center gap-2 px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl transition-all duration-200"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Cart Summary */}
      <div className="lg:hidden mb-4 space-y-2">
        <div className="bg-muted/50 rounded-lg p-3 border border-border">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground">Selected products:</span>
            <span className="text-foreground font-medium">
              {cart.filter(item => item.type === "product").length} products
            </span>
          </div>
          {/* Show selected products */}
          {cart.filter(item => item.type === "product").length > 0 && (
            <div className="space-y-2">
              {cart
                .filter(item => item.type === "product")
                .map((item, index) => (
                  <div key={index} className="flex items-center justify-between text-xs bg-background/50 rounded p-2">
                    <span className="text-foreground font-medium">{item.name}</span>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          className="w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                        >
                          -
                        </button>
                        <span className="text-muted-foreground px-2">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          className="w-5 h-5 bg-green-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-green-600 transition-colors"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-primary font-bold">
                        {(item.price * item.quantity).toLocaleString()} VND
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
        {selectedPromotion && discountAmount > 0 && (
          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 border border-green-200 dark:border-green-800">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-green-700 dark:text-green-300">Promotion:</span>
              <span className="text-green-700 dark:text-green-300 font-medium">
                {selectedPromotion.title}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-green-700 dark:text-green-300">Discount:</span>
              <span className="text-green-700 dark:text-green-300 font-bold">
                -{discountAmount.toLocaleString()} VND
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Product Grid - Simple Layout */}
      <div className="lg:hidden">
        <div className="grid grid-cols-2 gap-3">
          {products.length === 0 ? (
            <div className="col-span-2 text-center text-muted-foreground py-6">
              No products available to select.
            </div>
          ) : (
            products.map((product) => {
              const quantity = getProductQuantity(product.id);
              return (
                <div
                  key={product.id}
                  className="p-4 bg-muted border-2 border-border rounded-lg hover:border-primary hover:bg-muted/80 transition-all duration-200 relative overflow-hidden product-card"
                >
                  <h3 className="font-semibold text-sm text-foreground text-center mb-2">{product.name}</h3>
                  <p className="text-primary font-bold text-sm text-center mb-3">{product.price?.toLocaleString()} VND</p>
                  
                  {/* Quantity Controls */}
                  <div className="flex items-center justify-center gap-2">
                    {quantity > 0 ? (
                      <>
                        <button
                          onClick={() => handleQuantityChange(product.id, quantity - 1)}
                          className="w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                        >
                          -
                        </button>
                        <span className="text-foreground font-medium text-sm px-2">{quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(product.id, quantity + 1)}
                          className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-green-600 transition-colors"
                        >
                          +
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleProductAdd(product)}
                        className="w-full bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 text-xs"
                      >
                        <Plus className="h-3 w-3" />
                        Add
                      </button>
                    )}
                  </div>
                  
                  {/* Success icon overlay - shows when product is added */}
                  {quantity > 0 && (
                    <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-all duration-300 product-card-hover">
                      <div className="bg-green-500 text-white p-2 rounded-full transform scale-0 hover:scale-100 transition-all duration-300 product-card-icon">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Products Grid - Modern Design */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.length === 0 ? (
          <div className="col-span-full text-center py-16">
            <div className="bg-gray-800/50 rounded-2xl p-8 max-w-md mx-auto border border-gray-700/50">
              <ShoppingCart className="w-16 h-16 text-gray-500 mx-auto mb-6" />
              <h3 className="text-xl font-bold text-white mb-2">No Products</h3>
              <p className="text-gray-400 mb-6">Currently no products available to select.</p>
            </div>
          </div>
        ) : (
          products.map((product) => {
            const quantity = getProductQuantity(product.id);
            return (
              <div
                key={product.id}
                className="group bg-gradient-to-br from-gray-900/70 to-gray-800/70 hover:from-gray-800/70 hover:to-gray-700/70 transition-all duration-300 border border-gray-700/50 hover:border-gray-600/50 hover:shadow-xl hover:shadow-black/20 rounded-2xl overflow-hidden"
              >
                {/* Product Image Placeholder */}
                <div className="relative aspect-square overflow-hidden">
                  {/* Beautiful gradient placeholder with category-based colors */}
                  <div className={`absolute inset-0 ${
                    product.category === 'combo' 
                      ? 'bg-gradient-to-br from-purple-600/80 to-pink-600/80' 
                      : product.category === 'food' || product.category === 'đồ ăn'
                      ? 'bg-gradient-to-br from-orange-600/80 to-red-600/80'
                      : product.category === 'drink' || product.category === 'đồ uống'
                      ? 'bg-gradient-to-br from-blue-600/80 to-cyan-600/80'
                      : 'bg-gradient-to-br from-gray-600/80 to-gray-800/80'
                  }`}>
                    {/* Pattern overlay */}
                    <div className="absolute inset-0 opacity-20">
                      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
                      <div className="absolute top-2 left-2 w-8 h-8 bg-white/5 rounded-full"></div>
                      <div className="absolute bottom-4 right-4 w-12 h-12 bg-white/5 rounded-full"></div>
                      <div className="absolute top-1/2 right-2 w-6 h-6 bg-white/5 rounded-full"></div>
                    </div>
                    
                    {/* Large center icon */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
                        <div className="text-white">
                          {getCategoryIcon(product.category, 'lg')}
                        </div>
                      </div>
                    </div>
                    
                    {/* Product name overlay at bottom */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                      <p className="text-white font-semibold text-sm text-center truncate">
                        {product.name}
                      </p>
                    </div>
                  </div>
                  
                  {/* Discount badge */}
                  {hasDiscount(product) && (
                    <div className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                      -{product.discount}%
                    </div>
                  )}
                  
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                
                {/* Product Info */}
                <div className="p-5 space-y-4">
                  {/* Name & Category */}
                  <div>
                    {product.category && (
                      <div className="flex items-center gap-2 mb-2">
                        <div className="bg-gray-700/50 text-gray-300 text-xs px-2 py-1 rounded-md">
                          {getCategoryName(product.category)}
                        </div>
                      </div>
                    )}
                    <h3 className="font-bold text-white text-lg leading-tight mb-2 group-hover:text-red-300 transition-colors">
                      {product.name}
                    </h3>
                    {product.description && (
                      <p className="text-gray-400 text-sm line-clamp-2">
                        {product.description}
                      </p>
                    )}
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
                          <div className="bg-green-600 hover:bg-green-700 text-white text-xs px-2 py-1 rounded-md">
                            Save {(parseFloat(product.price) - getDisplayPrice(product)).toLocaleString()} VND
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-white font-bold text-xl">
                        {parseFloat(product.price || 0).toLocaleString()} VNĐ
                      </p>
                    )}
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="pt-2">
                    {quantity === 0 ? (
                      <button
                        onClick={() => handleProductAdd(product)}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-3 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-red-600/30 flex items-center justify-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Add to Cart
                      </button>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleQuantityChange(product.id, quantity - 1)}
                            className="flex-shrink-0 border border-gray-600 hover:border-red-500 hover:text-red-400 w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <div className="flex-1 text-center">
                            <span className="text-white font-bold text-lg">{quantity}</span>
                            <p className="text-gray-400 text-xs">in cart</p>
                          </div>
                          <button
                            onClick={() => handleQuantityChange(product.id, quantity + 1)}
                            className="flex-shrink-0 border border-gray-600 hover:border-green-500 hover:text-green-400 w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <button
                          onClick={() => onProductRemove(product.id)}
                          className="w-full bg-gray-700 hover:bg-red-600 text-white font-medium py-2 rounded-lg transition-all duration-200 text-sm"
                        >
                          Remove from Cart
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}; 
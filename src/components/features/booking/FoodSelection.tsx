"use client";
import { ArrowLeft, ArrowRight, Plus} from "lucide-react";

interface FoodSelectionProps {
  products: any[];
  cart: any[]; // Add cart prop to show selected products
  onProductAdd: (product: any) => void;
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
        Lỗi: Không thể tải danh sách sản phẩm. Vui lòng thử lại sau.
      </div>
    );
  }

  const handleProductAdd = (product: any) => {
    onProductAdd(product);
  };

  return (
    <div className="p-4 sm:p-8 bg-card border border-border backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
      <h2 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3 text-foreground">
        <div className="p-1.5 sm:p-2 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl">
          <span className="h-4 w-4 sm:h-5 sm:w-5 text-white">🍿</span>
        </div>
        Sản phẩm & Thức uống
      </h2>

      {/* Mobile Cart Summary */}
      <div className="lg:hidden mb-4 space-y-2">
        <div className="bg-muted/50 rounded-lg p-3 border border-border">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground">Sản phẩm đã chọn:</span>
            <span className="text-foreground font-medium">
              {cart.filter(item => item.type === "product").length} sản phẩm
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
                      <span className="text-muted-foreground">SL: {item.quantity}</span>
                      <span className="text-primary font-bold">
                        {(item.price * item.quantity).toLocaleString()} VNĐ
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
              <span className="text-green-700 dark:text-green-300">Khuyến mãi:</span>
              <span className="text-green-700 dark:text-green-300 font-medium">
                {selectedPromotion.title}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-green-700 dark:text-green-300">Giảm giá:</span>
              <span className="text-green-700 dark:text-green-300 font-bold">
                -{discountAmount.toLocaleString()} VNĐ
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
              Không có sản phẩm nào để chọn.
            </div>
          ) : (
            products.map((product) => (
              <div
                key={product.id}
                data-product-id={product.id}
                onClick={() => handleProductAdd(product)}
                className="p-4 bg-muted border-2 border-border rounded-lg hover:border-primary hover:bg-muted/80 transition-all duration-200 cursor-pointer relative overflow-hidden product-card"
              >
                <h3 className="font-semibold text-sm text-foreground text-center mb-2">{product.name}</h3>
                <p className="text-primary font-bold text-sm text-center">{product.price?.toLocaleString()} VNĐ</p>
                
                {/* Success icon overlay - shows on hover */}
                <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center opacity-0 transition-all duration-300 product-card-hover">
                  <div className="bg-green-500 text-white p-3 rounded-full transform scale-0 transition-all duration-300 product-card-icon">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Desktop Product Grid - Original Layout */}
      <div className="hidden lg:grid lg:grid-cols-3 gap-4">
        {products.length === 0 ? (
          <div className="col-span-full text-center text-muted-foreground py-8">
            Không có sản phẩm nào để chọn.
          </div>
        ) : (
          products.map((product) => (
            <div
              key={product.id}
              className="p-4 bg-muted border border-border rounded-lg hover:border-primary transition-all duration-300"
            >
              {/* Only render image if product.image exists */}
              {product.image && (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-32 object-cover rounded-lg mb-4"
                />
              )}
              <h3 className="font-semibold text-lg mb-2 text-foreground">{product.name}</h3>
              <p className="text-muted-foreground text-sm mb-2">{product.description || ''}</p>
              <p className="text-blue-400 font-bold text-lg mb-4">{product.price?.toLocaleString()} VNĐ</p>
              <button
                onClick={() => onProductAdd(product)}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white font-semibold py-2 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Thêm vào giỏ
              </button>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 sm:mt-6 flex gap-2 sm:gap-3">
        <button
          onClick={onBack}
          className="flex-1 bg-gradient-to-r from-gray-600/20 to-gray-700/20 border border-gray-500/50 hover:bg-gradient-to-r hover:from-gray-600/30 hover:to-gray-700/30 text-white font-semibold py-3 sm:py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 text-sm sm:text-base"
        >
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          Quay lại
        </button>
        <button
          onClick={onNext}
          className="flex-1 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white font-semibold py-3 sm:py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] flex items-center justify-center gap-2 text-sm sm:text-base"
        >
          Tiếp theo: Thanh toán
          <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      </div>
    </div>
  );
}; 
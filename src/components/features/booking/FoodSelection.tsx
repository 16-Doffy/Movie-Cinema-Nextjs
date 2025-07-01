"use client";
import { ArrowLeft, ArrowRight, Plus} from "lucide-react";

interface FoodSelectionProps {
  products: any[];
  onProductAdd: (product: any) => void;
  onBack: () => void;
  onNext: () => void;
}

export const FoodSelection = ({
  products,
  onProductAdd,
  onBack,
  onNext,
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

  return (
    <div className="p-8 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-3 text-white">
        <div className="p-2 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl">
          <span className="h-5 w-5 text-white">🍿</span>
        </div>
        Sản phẩm & Thức uống
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.length === 0 ? (
          <div className="col-span-full text-center text-gray-400 py-8">
            Không có sản phẩm nào để chọn.
          </div>
        ) : (
          products.map((product) => (
            <div
              key={product.id}
              className="p-4 bg-gradient-to-br from-gray-800/60 to-gray-900/60 border border-gray-700/50 rounded-lg hover:border-blue-500/50 transition-all duration-300"
            >
              {/* Only render image if product.image exists */}
              {product.image && (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-32 object-cover rounded-lg mb-4"
                />
              )}
              <h3 className="font-semibold text-lg mb-2 text-white">{product.name}</h3>
              <p className="text-gray-400 text-sm mb-2">{product.description || ''}</p>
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

      <div className="mt-6 flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 bg-gradient-to-r from-gray-600/20 to-gray-700/20 border border-gray-500/50 hover:bg-gradient-to-r hover:from-gray-600/30 hover:to-gray-700/30 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
        >
          <ArrowLeft className="h-5 w-5" />
          Quay lại
        </button>
        <button
          onClick={onNext}
          className="flex-1 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] flex items-center justify-center gap-2"
        >
          Tiếp theo: Thanh toán
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}; 
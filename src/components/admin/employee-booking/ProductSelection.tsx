import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ArrowLeft,
  ShoppingCart,
} from "lucide-react";
import type { EmployeeBookingProduct } from "@/types";

interface ProductSelectionProps {
  products: EmployeeBookingProduct[];
  onProductAdd: (product: EmployeeBookingProduct) => void;
  onBack: () => void;
  onNext: () => void;
}

export const ProductSelection = ({
  products,
  onProductAdd,
  onBack,
  onNext,
}: ProductSelectionProps) => {
  return (
    <Card className="p-8 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button
            onClick={onBack}
            variant="outline"
            className="border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h2 className="text-xl font-bold flex items-center gap-3 text-white">
            <div className="p-2 bg-gradient-to-br from-red-600 to-red-800 rounded-xl">
              <ShoppingCart className="h-5 w-5 text-white" />
            </div>
            Food & Beverages
          </h2>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <ShoppingCart className="h-4 w-4" />
          <span>{products.length} items available</span>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500/20 to-orange-700/20 rounded-full mb-6">
            <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-300 text-xl font-medium">
            Loading delicious options...
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Please wait while we fetch our menu
          </p>
        </div>
      ) : (
        <>
          {/* Beverages Section */}
          {products.filter(
            (p) =>
              p.category?.toLowerCase() === "beverage" &&
              p.type?.toLowerCase() !== "combo"
          ).length > 0 && (
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-blue-500/20 to-blue-700/20 rounded-xl">
                  <span className="text-3xl">🥤</span>
                </div>
                <div>
                  <h3 className="font-bold text-xl text-blue-300">
                    Beverages
                  </h3>
                  <p className="text-blue-400/70 text-sm">
                    {
                      products.filter(
                        (p) =>
                          p.category?.toLowerCase() === "beverage" &&
                          p.type?.toLowerCase() !== "combo"
                      ).length
                    }{" "}
                    items available
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {products
                  .filter(
                    (p) =>
                      p.category?.toLowerCase() === "beverage" &&
                      p.type?.toLowerCase() !== "combo"
                  )
                  .map((product, index) => (
                    <div
                      key={product.id}
                      className="group p-4 bg-gradient-to-r from-blue-500/10 to-blue-700/10 border border-blue-500/20 rounded-xl hover:border-blue-400/50 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300"
                      style={{
                        animationDelay: `${index * 100}ms`,
                        animation:
                          "fadeInLeft 0.5s ease-out forwards",
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-blue-500/20 rounded-xl">
                            <span className="text-2xl">🥤</span>
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-lg text-white group-hover:text-blue-200 transition-colors">
                              {product.name}
                            </h4>
                            <div className="flex items-center gap-3 mt-1">
                              {product.type && (
                                <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full border border-purple-500/30 font-medium">
                                  {product.type}
                                </span>
                              )}
                              {product.discount &&
                                product.discount > 0 && (
                                  <span className="px-2 py-1 bg-red-500/20 text-red-300 text-xs rounded-full border border-red-500/30 font-bold">
                                    -{product.discount}% OFF
                                  </span>
                                )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-bold text-xl text-blue-400">
                              {parseFloat(
                                product.price
                              ).toLocaleString("vi-VN")}
                              <span className="text-sm text-gray-400 ml-1">
                                VND
                              </span>
                            </p>
                          </div>
                          <Button
                            onClick={() => onProductAdd(product)}
                            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold px-6 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                          >
                            <div className="flex items-center gap-2">
                              <ShoppingCart className="h-4 w-4" />
                              Add
                            </div>
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Food & Snacks Section */}
          {products.filter(
            (p) =>
              p.category?.toLowerCase() !== "beverage" &&
              p.type?.toLowerCase() !== "combo"
          ).length > 0 && (
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-orange-500/20 to-orange-700/20 rounded-xl">
                  <span className="text-3xl">🍪</span>
                </div>
                <div>
                  <h3 className="font-bold text-xl text-orange-300">
                    Food & Snacks
                  </h3>
                  <p className="text-orange-400/70 text-sm">
                    {
                      products.filter(
                        (p) =>
                          p.category?.toLowerCase() !== "beverage" &&
                          p.type?.toLowerCase() !== "combo"
                      ).length
                    }{" "}
                    items available
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {products
                  .filter(
                    (p) =>
                      p.category?.toLowerCase() !== "beverage" &&
                      p.type?.toLowerCase() !== "combo"
                  )
                  .map((product, index) => (
                    <div
                      key={product.id}
                      className="group p-4 bg-gradient-to-r from-orange-500/10 to-orange-700/10 border border-orange-500/20 rounded-xl hover:border-orange-400/50 hover:shadow-lg hover:shadow-orange-500/10 transition-all duration-300"
                      style={{
                        animationDelay: `${
                          (index +
                            products.filter(
                              (p) =>
                                p.category?.toLowerCase() ===
                                  "beverage" &&
                                p.type?.toLowerCase() !== "combo"
                            ).length) *
                          100
                        }ms`,
                        animation:
                          "fadeInLeft 0.5s ease-out forwards",
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-orange-500/20 rounded-xl">
                            <span className="text-2xl">🍪</span>
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-lg text-white group-hover:text-orange-200 transition-colors">
                              {product.name}
                            </h4>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="px-2 py-1 bg-amber-500/20 text-amber-300 text-xs rounded-full border border-amber-500/30 font-medium">
                                {product.category}
                              </span>
                              {product.type && (
                                <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full border border-purple-500/30 font-medium">
                                  {product.type}
                                </span>
                              )}
                              {product.discount &&
                                product.discount > 0 && (
                                  <span className="px-2 py-1 bg-red-500/20 text-red-300 text-xs rounded-full border border-red-500/30 font-bold">
                                    -{product.discount}% OFF
                                  </span>
                                )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-bold text-xl text-orange-400">
                              {parseFloat(
                                product.price
                              ).toLocaleString("vi-VN")}
                              <span className="text-sm text-gray-400 ml-1">
                                VND
                              </span>
                            </p>
                          </div>
                          <Button
                            onClick={() => onProductAdd(product)}
                            className="bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white font-semibold px-6 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                          >
                            <div className="flex items-center gap-2">
                              <ShoppingCart className="h-4 w-4" />
                              Add
                            </div>
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Combos Section */}
          {products.filter((p) => p.type?.toLowerCase() === "combo")
            .length > 0 && (
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-purple-500/20 to-purple-700/20 rounded-xl">
                  <span className="text-3xl">🎁</span>
                </div>
                <div>
                  <h3 className="font-bold text-xl text-purple-300">
                    Combo Deals
                  </h3>
                  <p className="text-purple-400/70 text-sm">
                    {
                      products.filter(
                        (p) => p.type?.toLowerCase() === "combo"
                      ).length
                    }{" "}
                    special offers available
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {products
                  .filter((p) => p.type?.toLowerCase() === "combo")
                  .map((product, index) => {
                    const basePrice = parseFloat(product.price);
                    const discountAmount = product.discount
                      ? (product.discount / 100) * basePrice
                      : 0;
                    const finalPrice = basePrice - discountAmount;

                    return (
                      <div
                        key={product.id}
                        className="group p-4 bg-gradient-to-r from-purple-500/10 to-purple-700/10 border border-purple-500/20 rounded-xl hover:border-purple-400/50 hover:shadow-lg hover:shadow-purple-500/10 transition-all duration-300"
                        style={{
                          animationDelay: `${
                            (index +
                              products.filter(
                                (p) =>
                                  p.category?.toLowerCase() ===
                                    "beverage" &&
                                  p.type?.toLowerCase() !== "combo"
                              ).length +
                              products.filter(
                                (p) =>
                                  p.category?.toLowerCase() !==
                                    "beverage" &&
                                  p.type?.toLowerCase() !== "combo"
                              ).length) *
                            100
                          }ms`,
                          animation:
                            "fadeInLeft 0.5s ease-out forwards",
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="p-3 bg-purple-500/20 rounded-xl">
                              <span className="text-2xl">🎁</span>
                            </div>
                            <div className="flex-1">
                              <h4 className="font-bold text-lg text-white group-hover:text-purple-200 transition-colors">
                                {product.name}
                              </h4>
                              <div className="flex items-center gap-3 mt-1">
                                <span className="px-2 py-1 bg-amber-500/20 text-amber-300 text-xs rounded-full border border-amber-500/30 font-medium">
                                  {product.category}
                                </span>
                                <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full border border-purple-500/30 font-medium">
                                  Combo Deal
                                </span>
                                {product.discount &&
                                  product.discount > 0 && (
                                    <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded-full border border-green-500/30 font-bold">
                                      Save {product.discount}%
                                    </span>
                                  )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              {product.discount &&
                              product.discount > 0 ? (
                                <div>
                                  <p className="text-sm text-gray-400 line-through">
                                    {basePrice.toLocaleString(
                                      "vi-VN"
                                    )}{" "}
                                    VND
                                  </p>
                                  <p className="font-bold text-xl text-purple-400">
                                    {finalPrice.toLocaleString(
                                      "vi-VN"
                                    )}
                                    <span className="text-sm text-gray-400 ml-1">
                                      VND
                                    </span>
                                  </p>
                                </div>
                              ) : (
                                <p className="font-bold text-xl text-purple-400">
                                  {basePrice.toLocaleString("vi-VN")}
                                  <span className="text-sm text-gray-400 ml-1">
                                    VND
                                  </span>
                                </p>
                              )}
                            </div>
                            <Button
                              onClick={() => onProductAdd(product)}
                              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold px-6 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                            >
                              <div className="flex items-center gap-2">
                                <ShoppingCart className="h-4 w-4" />
                                Add
                              </div>
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </>
      )}

      <div className="mt-8 flex gap-3">
        <Button
          onClick={onNext}
          className="flex-1 bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
        >
          <div className="flex items-center justify-center gap-2">
            Next
            <ArrowLeft className="h-5 w-5 rotate-180" />
          </div>
        </Button>
      </div>
    </Card>
  );
}; 
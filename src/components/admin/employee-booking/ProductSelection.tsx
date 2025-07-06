import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingCart,
  Star,
  Plus,
  Zap,
  Gift,
  Crown,
  Sparkles,
  Coffee,
  Utensils,
  Package,
  TrendingUp,
  Award,
  Percent,
  Heart,
  Clock,
} from "lucide-react";
import type { EmployeeBookingProduct } from "@/api/types";

interface ProductSelectionProps {
  products: EmployeeBookingProduct[];
  onProductAdd: (product: EmployeeBookingProduct) => void;
  onBack: () => void;
  onNext: () => void;
}

export const ProductSelection = ({
  products,
  onProductAdd,
}: ProductSelectionProps) => {
  // Helper function to format Vietnamese currency
  const formatVND = (amount: number) => {
    return amount.toLocaleString("vi-VN") + " đ";
  };

  // Enhanced product icon selector with better variety
  const getProductIcon = (category: string, type: string, name: string) => {
    if (type?.toLowerCase() === "combo") return <Gift className="h-6 w-6" />;
    if (category?.toLowerCase() === "beverage") {
      if (name.toLowerCase().includes("coffee"))
        return <Coffee className="h-6 w-6" />;
      return <Coffee className="h-6 w-6" />; // Default beverage icon
    }
    if (category?.toLowerCase().includes("snack"))
      return <Package className="h-6 w-6" />;
    return <Utensils className="h-6 w-6" />;
  };

  // Enhanced emoji selector for better visual appeal
  const getProductEmoji = (category: string, type: string, name: string) => {
    if (type?.toLowerCase() === "combo") return "🎁";
    if (category?.toLowerCase() === "beverage") {
      if (name.toLowerCase().includes("coffee")) return "☕";
      if (name.toLowerCase().includes("soda")) return "🥤";
      if (name.toLowerCase().includes("juice")) return "🧃";
      return "🥤";
    }
    if (category?.toLowerCase().includes("snack")) return "🍿";
    if (category?.toLowerCase().includes("food")) return "🍕";
    return "🍪";
  };

  // Enhanced color scheme for different product types
  const getProductColorScheme = (category: string, type: string) => {
    if (type?.toLowerCase() === "combo")
      return {
        bg: "from-purple-500/15 to-indigo-600/15",
        border: "border-purple-500/30",
        hover: "hover:border-purple-400/60 hover:shadow-purple-500/20",
        text: "text-purple-300",
        icon: "bg-purple-500/25",
        button:
          "from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 shadow-purple-500/25",
      };

    if (category?.toLowerCase() === "beverage")
      return {
        bg: "from-blue-500/15 to-cyan-600/15",
        border: "border-blue-500/30",
        hover: "hover:border-blue-400/60 hover:shadow-blue-500/20",
        text: "text-blue-300",
        icon: "bg-blue-500/25",
        button:
          "from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-blue-500/25",
      };

    return {
      bg: "from-orange-500/15 to-amber-600/15",
      border: "border-orange-500/30",
      hover: "hover:border-orange-400/60 hover:shadow-orange-500/20",
      text: "text-orange-300",
      icon: "bg-orange-500/25",
      button:
        "from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 shadow-orange-500/25",
    };
  };

  // Helper to calculate discount savings
  const calculateDiscount = (product: EmployeeBookingProduct) => {
    const basePrice = parseFloat(product.price);
    const discountAmount = product.discount
      ? (product.discount / 100) * basePrice
      : 0;
    return {
      originalPrice: basePrice,
      discountAmount,
      finalPrice: Math.ceil((basePrice - discountAmount) / 1000) * 1000,
      savings: discountAmount,
    };
  };

  return (
    <div className="relative">
      {/* Enhanced Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl animate-pulse animation-delay-2000" />
        <div className="absolute top-1/2 right-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl animate-pulse animation-delay-4000" />
      </div>

      <Card className="relative p-8 glass-effect border border-orange-500/20 backdrop-blur-xl shadow-2xl shadow-orange-500/10 rounded-3xl w-full max-w-none overflow-hidden animate-fade-in">
        {/* Enhanced Header */}
        <div className="relative mb-10">
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-gradient-to-br from-orange-600/20 to-orange-700/20 backdrop-blur-sm border border-orange-500/30 shadow-lg shadow-orange-500/25">
                  <ShoppingCart className="h-7 w-7 text-orange-400" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-white via-orange-100 to-orange-200 bg-clip-text text-transparent">
                    Food & Beverages
                  </h2>
                  <div className="flex items-center gap-3 mt-1">
                    <Badge
                      variant="outline"
                      className="bg-orange-500/10 text-orange-300 border-orange-500/30"
                    >
                      {products.length} items available
                    </Badge>
                    <div className="flex items-center gap-1">
                      <span className="text-orange-300 text-sm font-medium">
                        Fresh & Delicious
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-20">
            <div className="relative mb-8">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-orange-500/20 to-orange-700/20 rounded-3xl shadow-2xl">
                <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-red-500/10 rounded-3xl blur-xl"></div>
            </div>
            <h3 className="text-3xl font-bold text-orange-300 mb-4">
              Loading Delicious Options...
            </h3>
            <p className="text-orange-200/80 text-lg font-medium mb-2">
              Preparing our fresh menu selection
            </p>
            <p className="text-gray-400 max-w-md mx-auto">
              Please wait while we fetch our food and beverage collection for
              you.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Enhanced Beverages Section */}
            {products.filter(
              (p) =>
                p.category?.toLowerCase() === "beverage" &&
                p.type?.toLowerCase() !== "combo"
            ).length > 0 && (
              <div className="animate-slide-up">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-600/20 to-cyan-600/20 backdrop-blur-sm border border-blue-500/30 shadow-lg shadow-blue-500/25">
                      <Coffee className="h-8 w-8 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-2xl text-blue-300 mb-1">
                        Beverages
                      </h3>
                      <div className="flex items-center gap-3">
                        <Badge
                          variant="outline"
                          className="bg-blue-500/10 text-blue-300 border-blue-500/30"
                        >
                          {
                            products.filter(
                              (p) =>
                                p.category?.toLowerCase() === "beverage" &&
                                p.type?.toLowerCase() !== "combo"
                            ).length
                          }{" "}
                          items
                        </Badge>
                        <div className="flex items-center gap-1">
                          <Sparkles className="h-4 w-4 text-blue-400" />
                          <span className="text-blue-200 text-sm">
                            Refreshing selections
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <TrendingUp className="h-6 w-6 text-blue-400 animate-pulse" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products
                    .filter(
                      (p) =>
                        p.category?.toLowerCase() === "beverage" &&
                        p.type?.toLowerCase() !== "combo"
                    )
                    .map((product, index) => {
                      const colors = getProductColorScheme(
                        product.category || "",
                        product.type || ""
                      );
                      const discount = calculateDiscount(product);

                      return (
                        <Card
                          key={product.id}
                          className={`group p-6 glass-effect border backdrop-blur-xl ${colors.border} ${colors.hover} transition-all duration-500 rounded-2xl hover:-translate-y-2 hover:scale-105 animate-slide-up shadow-xl hover:shadow-2xl`}
                          style={{
                            animationDelay: `${index * 150}ms`,
                            background: `linear-gradient(135deg, ${colors.bg
                              .replace("from-", "rgba(")
                              .replace("to-", ", rgba(")
                              .replace("/15", ", 0.15)")})`,
                          }}
                        >
                          <div className="space-y-4">
                            {/* Product Header */}
                            <div className="flex items-start justify-between">
                              <div
                                className={`p-3 rounded-xl ${colors.icon} shadow-lg group-hover:scale-110 transition-all duration-300`}
                              >
                                <span className="text-3xl">
                                  {getProductEmoji(
                                    product.category || "",
                                    product.type || "",
                                    product.name
                                  )}
                                </span>
                              </div>

                              {product.discount && product.discount > 0 && (
                                <div className="flex flex-col items-end gap-1">
                                  <Badge className="bg-gradient-to-r from-red-500/80 to-red-600/80 text-red-100 border-red-400/60 shadow-lg shadow-red-500/25 animate-pulse">
                                    <Percent className="h-3 w-3 mr-1" />
                                    {product.discount}% OFF
                                  </Badge>
                                  <div className="text-xs text-green-300 font-medium">
                                    Save {formatVND(discount.savings)}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Product Info */}
                            <div>
                              <h4
                                className={`font-bold text-xl text-white group-hover:${colors.text} transition-colors duration-300 mb-2`}
                              >
                                {product.name}
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                {product.type && (
                                  <Badge
                                    variant="outline"
                                    className="bg-purple-500/15 text-purple-300 border-purple-500/30 text-xs"
                                  >
                                    {product.type}
                                  </Badge>
                                )}
                              </div>
                            </div>

                            {/* Price and Action */}
                            <div className="flex items-end justify-between pt-4 border-t border-gray-600/30">
                              <div>
                                {product.discount && product.discount > 0 ? (
                                  <div>
                                    <p className="text-sm text-gray-400 line-through">
                                      {formatVND(discount.originalPrice)}
                                    </p>
                                    <p
                                      className={`font-bold text-2xl ${colors.text}`}
                                    >
                                      {formatVND(discount.finalPrice)}
                                    </p>
                                  </div>
                                ) : (
                                  <p
                                    className={`font-bold text-2xl ${colors.text}`}
                                  >
                                    {formatVND(parseFloat(product.price))}
                                  </p>
                                )}
                              </div>
                              <Button
                                onClick={() => onProductAdd(product)}
                                className={`bg-gradient-to-r ${colors.button} text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110 group-hover:animate-pulse`}
                              >
                                <Plus className="h-4 w-4 mr-2" />
                                Add
                              </Button>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Enhanced Food & Snacks Section */}
            {products.filter(
              (p) =>
                p.category?.toLowerCase() !== "beverage" &&
                p.type?.toLowerCase() !== "combo"
            ).length > 0 && (
              <div className="animate-slide-up animation-delay-200">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-orange-600/20 to-amber-600/20 backdrop-blur-sm border border-orange-500/30 shadow-lg shadow-orange-500/25">
                      <Utensils className="h-8 w-8 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-2xl text-orange-300 mb-1">
                        Snacks
                      </h3>
                      <div className="flex items-center gap-3">
                        <Badge
                          variant="outline"
                          className="bg-orange-500/10 text-orange-300 border-orange-500/30"
                        >
                          {
                            products.filter(
                              (p) =>
                                p.category?.toLowerCase() !== "beverage" &&
                                p.type?.toLowerCase() !== "combo"
                            ).length
                          }{" "}
                          items
                        </Badge>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4 text-orange-400" />
                          <span className="text-orange-200 text-sm">
                            Freshly prepared
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Award className="h-6 w-6 text-orange-400 animate-bounce-slow" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products
                    .filter(
                      (p) =>
                        p.category?.toLowerCase() !== "beverage" &&
                        p.type?.toLowerCase() !== "combo"
                    )
                    .map((product, index) => {
                      const colors = getProductColorScheme(
                        product.category || "",
                        product.type || ""
                      );
                      const discount = calculateDiscount(product);

                      return (
                        <Card
                          key={product.id}
                          className={`group p-6 glass-effect border backdrop-blur-xl ${colors.border} ${colors.hover} transition-all duration-500 rounded-2xl hover:-translate-y-2 hover:scale-105 animate-slide-up shadow-xl hover:shadow-2xl`}
                          style={{
                            animationDelay: `${
                              (index +
                                products.filter(
                                  (p) =>
                                    p.category?.toLowerCase() === "beverage" &&
                                    p.type?.toLowerCase() !== "combo"
                                ).length) *
                              150
                            }ms`,
                            background: `linear-gradient(135deg, ${colors.bg
                              .replace("from-", "rgba(")
                              .replace("to-", ", rgba(")
                              .replace("/15", ", 0.15)")})`,
                          }}
                        >
                          <div className="space-y-4">
                            {/* Product Header */}
                            <div className="flex items-start justify-between">
                              <div
                                className={`p-3 rounded-xl ${colors.icon} shadow-lg group-hover:scale-110 transition-all duration-300`}
                              >
                                <span className="text-3xl">
                                  {getProductEmoji(
                                    product.category || "",
                                    product.type || "",
                                    product.name
                                  )}
                                </span>
                              </div>

                              {product.discount && product.discount > 0 && (
                                <div className="flex flex-col items-end gap-1">
                                  <Badge className="bg-gradient-to-r from-red-500/80 to-red-600/80 text-red-100 border-red-400/60 shadow-lg shadow-red-500/25 animate-pulse">
                                    <Percent className="h-3 w-3 mr-1" />
                                    {product.discount}% OFF
                                  </Badge>
                                  <div className="text-xs text-green-300 font-medium">
                                    Save {formatVND(discount.savings)}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Product Info */}
                            <div>
                              <h4
                                className={`font-bold text-xl text-white group-hover:${colors.text} transition-colors duration-300 mb-2`}
                              >
                                {product.name}
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                <Badge
                                  variant="outline"
                                  className="bg-amber-500/15 text-amber-300 border-amber-500/30 text-xs"
                                >
                                  {product.category}
                                </Badge>
                                {product.type && (
                                  <Badge
                                    variant="outline"
                                    className="bg-purple-500/15 text-purple-300 border-purple-500/30 text-xs"
                                  >
                                    {product.type}
                                  </Badge>
                                )}
                              </div>
                            </div>

                            {/* Price and Action */}
                            <div className="flex items-end justify-between pt-4 border-t border-gray-600/30">
                              <div>
                                {product.discount && product.discount > 0 ? (
                                  <div>
                                    <p className="text-sm text-gray-400 line-through">
                                      {formatVND(discount.originalPrice)}
                                    </p>
                                    <p
                                      className={`font-bold text-2xl ${colors.text}`}
                                    >
                                      {formatVND(discount.finalPrice)}
                                    </p>
                                  </div>
                                ) : (
                                  <p
                                    className={`font-bold text-2xl ${colors.text}`}
                                  >
                                    {formatVND(parseFloat(product.price))}
                                  </p>
                                )}
                              </div>
                              <Button
                                onClick={() => onProductAdd(product)}
                                className={`bg-gradient-to-r ${colors.button} text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110 group-hover:animate-pulse`}
                              >
                                <Plus className="h-4 w-4 mr-2" />
                                Add
                              </Button>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Enhanced Combos Section */}
            {products.filter((p) => p.type?.toLowerCase() === "combo").length >
              0 && (
              <div className="animate-slide-up animation-delay-400">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-600/20 to-indigo-600/20 backdrop-blur-sm border border-purple-500/30 shadow-lg shadow-purple-500/25">
                      <Gift className="h-8 w-8 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-2xl text-purple-300 mb-1">
                        Exclusive Combo Deals
                      </h3>
                      <div className="flex items-center gap-3">
                        <Badge
                          variant="outline"
                          className="bg-purple-500/10 text-purple-300 border-purple-500/30"
                        >
                          {
                            products.filter(
                              (p) => p.type?.toLowerCase() === "combo"
                            ).length
                          }{" "}
                          special offers
                        </Badge>
                        <div className="flex items-center gap-1">
                          <Zap className="h-4 w-4 text-purple-400 animate-pulse" />
                          <span className="text-purple-200 text-sm">
                            Best value packages
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Crown className="h-6 w-6 text-purple-400 animate-bounce-slow" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products
                    .filter((p) => p.type?.toLowerCase() === "combo")
                    .map((product, index) => {
                      const colors = getProductColorScheme(
                        product.category || "",
                        product.type || ""
                      );
                      const discount = calculateDiscount(product);

                      return (
                        <Card
                          key={product.id}
                          className={`group p-6 glass-effect border backdrop-blur-xl ${colors.border} ${colors.hover} transition-all duration-500 rounded-2xl hover:-translate-y-2 hover:scale-105 animate-slide-up shadow-xl hover:shadow-2xl relative overflow-hidden`}
                          style={{
                            animationDelay: `${
                              (index +
                                products.filter(
                                  (p) => p.type?.toLowerCase() !== "combo"
                                ).length) *
                              150
                            }ms`,
                            background: `linear-gradient(135deg, ${colors.bg
                              .replace("from-", "rgba(")
                              .replace("to-", ", rgba(")
                              .replace("/15", ", 0.15)")})`,
                          }}
                        >
                          {/* Special Combo Badge */}
                          <div className="absolute top-4 right-4">
                            <Badge className="bg-gradient-to-r from-purple-500/90 to-indigo-600/90 text-purple-100 border-purple-400/60 shadow-lg shadow-purple-500/25">
                              <Crown className="h-3 w-3 mr-1" />
                              COMBO
                            </Badge>
                          </div>

                          <div className="space-y-4">
                            {/* Product Header */}
                            <div className="flex items-start justify-between">
                              <div
                                className={`p-3 rounded-xl ${colors.icon} shadow-lg group-hover:scale-110 transition-all duration-300`}
                              >
                                <span className="text-3xl">🎁</span>
                              </div>

                              {product.discount && product.discount > 0 && (
                                <div className="flex flex-col items-end gap-1">
                                  <Badge className="bg-gradient-to-r from-green-500/80 to-emerald-600/80 text-green-100 border-green-400/60 shadow-lg shadow-green-500/25 animate-pulse">
                                    <Sparkles className="h-3 w-3 mr-1" />
                                    Save {product.discount}%
                                  </Badge>
                                  <div className="text-xs text-green-300 font-bold">
                                    {formatVND(discount.savings)} OFF
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Product Info */}
                            <div>
                              <h4
                                className={`font-bold text-xl text-white group-hover:${colors.text} transition-colors duration-300 mb-2`}
                              >
                                {product.name}
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                <Badge
                                  variant="outline"
                                  className="bg-amber-500/15 text-amber-300 border-amber-500/30 text-xs"
                                >
                                  {product.category}
                                </Badge>
                                <Badge
                                  variant="outline"
                                  className="bg-purple-500/15 text-purple-300 border-purple-500/30 text-xs"
                                >
                                  <Gift className="h-3 w-3 mr-1" />
                                  Combo Deal
                                </Badge>
                              </div>
                            </div>

                            {/* Price and Action */}
                            <div className="flex items-end justify-between pt-4 border-t border-gray-600/30">
                              <div>
                                {product.discount && product.discount > 0 ? (
                                  <div>
                                    <p className="text-sm text-gray-400 line-through">
                                      {formatVND(discount.originalPrice)}
                                    </p>
                                    <p
                                      className={`font-bold text-2xl ${colors.text}`}
                                    >
                                      {formatVND(discount.finalPrice)}
                                    </p>
                                  </div>
                                ) : (
                                  <p
                                    className={`font-bold text-2xl ${colors.text}`}
                                  >
                                    {formatVND(parseFloat(product.price))}
                                  </p>
                                )}
                              </div>
                              <Button
                                onClick={() => onProductAdd(product)}
                                className={`bg-gradient-to-r ${colors.button} text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110 group-hover:animate-pulse relative overflow-hidden`}
                              >
                                <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                <Plus className="h-4 w-4 mr-2 relative z-10" />
                                <span className="relative z-10">Add</span>
                              </Button>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};


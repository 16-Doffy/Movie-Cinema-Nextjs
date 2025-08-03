import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, Trash2 } from "lucide-react";

interface OrderSummaryProps {
  cart: any[];
  updateQuantity: (productId: string | number, quantity: number) => void;
  getTotalPrice: () => number;
  selectedPromotion?: any;
}

export function OrderSummary({
  cart,
  updateQuantity,
  getTotalPrice,
  selectedPromotion,
}: OrderSummaryProps) {
  const tickets = cart.filter((item) => item.type === "ticket");
  const products = cart.filter((item) => item.type === "product");

  const handleQuantityChange = (item: any, newQuantity: number) => {
    if (newQuantity === 0) {
      updateQuantity(item.id, 0);
    } else {
      updateQuantity(item.id, newQuantity);
    }
  };

  return (
    <Card className="bg-gray-800/50 sticky top-4">
      <CardHeader>
        <CardTitle className="text-white">Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Tickets */}
        {tickets.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-semibold text-white">Movie Tickets</h4>
            {tickets.map((ticket) => (
              <div key={ticket.id} className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
                <div className="flex-1">
                  <p className="text-white font-medium">{ticket.name}</p>
                  <p className="text-gray-400 text-sm">{ticket.audience_type}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-white font-semibold">
                    {ticket.price.toLocaleString()} VND
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Products */}
        {products.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-semibold text-white">Food & Beverages</h4>
            {products.map((product) => (
              <div key={product.id} className="p-3 bg-gray-700/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white font-medium">{product.name}</p>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleQuantityChange(product, 0)}
                    className="text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuantityChange(product, product.quantity - 1)}
                      disabled={product.quantity <= 1}
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="text-white font-semibold min-w-[2rem] text-center">
                      {product.quantity}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuantityChange(product, product.quantity + 1)}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                  <span className="text-white font-semibold">
                    {(product.price * product.quantity).toLocaleString()} VND
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {cart.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-400">No items in cart</p>
          </div>
        )}

        {/* Total */}
        {cart.length > 0 && (
          <div className="border-t border-gray-600 pt-4">
            {selectedPromotion && (
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <span className="text-white">Promotion:</span>
                  <Badge variant="outline" className="ml-2 bg-red-900/30 text-red-400">
                    {selectedPromotion.title} ({selectedPromotion.discount}%)
                  </Badge>
                </div>
                <span className="text-red-400">-{(getTotalPrice() * (selectedPromotion.discount / 100)).toLocaleString()} VND</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-white font-semibold text-lg">Total:</span>
              <span className="text-white font-bold text-xl">
                {(selectedPromotion 
                  ? getTotalPrice() * (1 - selectedPromotion.discount / 100)
                  : getTotalPrice()
                ).toLocaleString()} VND
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
} 
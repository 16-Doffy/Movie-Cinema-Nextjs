"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gift, Star, User } from "lucide-react";
import { Promotion } from "@/api/types";
import { promotionsApi } from "@/api/modules/promotions";

interface UserPromotionSelectionProps {
  onBack: () => void;
  onNext: () => void;
  onPromotionSelect: (promotion: Promotion | null) => void;
  selectedPromotion: Promotion | null;
  totalPrice?: number;
  discountAmount?: number;
}

export function UserPromotionSelection({
  onBack,
  onNext,
  onPromotionSelect,
  selectedPromotion,
  totalPrice = 0,
  discountAmount = 0,
}: UserPromotionSelectionProps) {
  const [availablePromotions, setAvailablePromotions] = useState<Promotion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  // const [userScore, setUserScore] = useState<number | null>(null);
  // const [currentUser, setCurrentUser] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  // const auth = useAuth();

  // Fetch available promotions only
  useEffect(() => {
    const fetchPromotions = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const promotions = await promotionsApi.getAllForUsers();
        setAvailablePromotions(promotions);
      } catch (error) {
        setAvailablePromotions([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPromotions();
  }, []);

  const handlePromotionSelect = (promotion: Promotion | null) => {
    onPromotionSelect(promotion);
  };

  return (
    <div className="p-4 sm:p-8 bg-card border border-border backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none space-y-3 sm:space-y-4">
      {/* Mobile Summary */}
      <div className="lg:hidden space-y-2">
        <div className="bg-muted/50 rounded-lg p-3 border border-border">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground">Khuyến mãi:</span>
            <span className="text-foreground font-medium">
              {selectedPromotion ? selectedPromotion.title : "Chưa chọn"}
            </span>
          </div>
          {selectedPromotion && discountAmount > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Giảm giá:</span>
              <span className="text-green-600 font-bold">
                -{discountAmount.toLocaleString()} VNĐ
              </span>
            </div>
          )}
        </div>
        {selectedPromotion && (
          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 border border-green-200 dark:border-green-800">
            <div className="flex items-center justify-between text-sm">
              <span className="text-green-700 dark:text-green-300">Tổng sau giảm:</span>
              <span className="text-green-700 dark:text-green-300 font-bold">
                {(totalPrice - discountAmount).toLocaleString()} VNĐ
              </span>
            </div>
          </div>
        )}
      </div>


      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-3 sm:py-4">
          <span className="text-muted-foreground text-sm sm:text-base">Đang tải khuyến mãi...</span>
        </div>
      )}

      {/* Promotions List */}
      {!isLoading && availablePromotions.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {/* No Promotion Option */}
          <div className="w-full">
            <Card 
              className={`p-2.5 sm:p-3 cursor-pointer transition-all duration-300 hover:shadow-md border relative h-full ${
                !selectedPromotion 
                  ? 'ring-2 ring-primary bg-gradient-to-r from-primary/10 to-primary/5 border-primary/50 shadow-lg shadow-primary/20 scale-105' 
                  : 'hover:bg-muted/50 border-border hover:scale-102'
              }`}
              onClick={() => handlePromotionSelect(null)}
            >
              {!selectedPromotion && (
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className={`font-medium ${!selectedPromotion ? 'text-primary' : 'text-foreground'}`}>
                    Không sử dụng khuyến mãi
                  </h4>
                  <p className="text-sm text-muted-foreground">Thanh toán giá gốc</p>
                </div>
                <Badge variant={!selectedPromotion ? "default" : "outline"} className={!selectedPromotion ? "bg-primary text-primary-foreground" : ""}>
                  0% giảm
                </Badge>
              </div>
            </Card>
          </div>

          {/* Available Promotions */}
          {availablePromotions.map((promotion) => (
            <div key={promotion.id} className="w-full">
              <Card 
                className={`p-2.5 sm:p-3 cursor-pointer transition-all duration-300 hover:shadow-md border relative h-full ${
                  selectedPromotion?.id === promotion.id 
                    ? 'ring-2 ring-primary bg-gradient-to-r from-primary/10 to-primary/5 border-primary/50 shadow-lg shadow-primary/20 scale-105' 
                    : 'hover:bg-muted/50 border-border hover:scale-102'
                }`}
                onClick={() => handlePromotionSelect(promotion)}
              >
                {selectedPromotion?.id === promotion.id && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <Gift className={`w-4 h-4 ${selectedPromotion?.id === promotion.id ? 'text-primary' : 'text-muted-foreground'}`} />
                      <h4 className={`font-medium ${selectedPromotion?.id === promotion.id ? 'text-primary' : 'text-foreground'}`}>
                        {promotion.title}
                      </h4>
                    </div>
                    {promotion.detail && (
                      <p className="text-sm text-muted-foreground mb-1">{promotion.detail}</p>
                    )}
                    {promotion.exchange && (
                      <div className="flex items-center space-x-1">
                        <Star className="w-3 h-3 text-amber-500" />
                        <span className="text-xs text-muted-foreground">
                          Cần {promotion.exchange} điểm
                        </span>
                      </div>
                    )}
                  </div>
                  <Badge 
                    variant={selectedPromotion?.id === promotion.id ? "default" : "secondary"} 
                    className={selectedPromotion?.id === promotion.id ? "bg-primary text-primary-foreground" : "bg-green-500/20 text-green-700"}
                  >
                    {promotion.discount} giảm
                  </Badge>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}

      {/* No Promotions Available */}
      {!isLoading && availablePromotions.length === 0 && !error && (
        <div className="text-center py-8">
          <Gift className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg font-medium text-muted-foreground mb-2">
            Không có khuyến mãi khả dụng
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            Hiện tại không có khuyến mãi nào đang diễn ra. Bạn có thể tiếp tục thanh toán với giá gốc.
          </p>
          <Card 
            className="p-3 sm:p-4 cursor-pointer transition-all duration-200 hover:shadow-md border ring-2 ring-primary bg-primary/10 border-primary/30 shadow-lg shadow-primary/10"
            onClick={() => handlePromotionSelect(null)}
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Tiếp tục không khuyến mãi</h4>
                <p className="text-sm text-muted-foreground">Thanh toán giá gốc</p>
              </div>
              <Badge variant="outline">0% giảm</Badge>
            </div>
          </Card>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600 text-center">{error}</p>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-6">
        <button
          onClick={onBack}
          className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors duration-200"
        >
          Quay lại
        </button>
        <button
          onClick={onNext}
          disabled={!selectedPromotion && availablePromotions.length > 0}
          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
        >
          Tiếp tục
        </button>
      </div>
    </div>
  );
} 
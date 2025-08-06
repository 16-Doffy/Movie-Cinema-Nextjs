"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gift, Star, User, Percent, DollarSign, ArrowLeft, ArrowRight, Tag, TrendingDown, Lock } from "lucide-react";
import { Promotion } from "@/api/types";
import { promotionsApi } from "@/api/modules/promotions";
import Cookies from 'js-cookie';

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
  const [userScore, setUserScore] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch user score and promotions
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Get access token
        const accessToken = Cookies.get('accessToken');
        
        // Fetch user profile to get current score
        if (accessToken) {
          try {
            const profileResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/profile`, {
              method: 'GET',
              headers: {
                'accept': '*/*',
                'Authorization': `Bearer ${accessToken}`
              }
            });

            if (profileResponse.ok) {
              const profileData = await profileResponse.json();
              setUserScore(profileData.score ?? 0);
            } else {
              setUserScore(0); // Fallback for non-logged users
            }
          } catch (profileError) {
            console.error("Error fetching user profile:", profileError);
            setUserScore(0);
          }
        } else {
          setUserScore(0); // Not logged in
        }

        // Fetch available promotions
        const promotions = await promotionsApi.getAllForUsers();
        setAvailablePromotions(promotions);
      } catch (error) {
        console.error("Error fetching data:", error);
        setAvailablePromotions([]);
        setError("Failed to load promotions");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handlePromotionSelect = (promotion: Promotion | null) => {
    // Check if user has enough points for this promotion
    if (promotion && promotion.exchange && promotion.exchange > 0) {
      if (userScore === null || userScore < promotion.exchange) {
        // Don't allow selection if not enough points
        return;
      }
    }
    onPromotionSelect(promotion);
  };

  // Check if promotion is available for user (enough points)
  const isPromotionAvailable = (promotion: Promotion) => {
    if (!promotion.exchange || promotion.exchange <= 0) {
      return true; // No points required
    }
    return userScore !== null && userScore >= promotion.exchange;
  };

  // 🎯 Enhanced discount calculation logic (matches useCart logic)
  const calculateDiscountAmount = (promotion: Promotion | null) => {
    if (!promotion || totalPrice === 0) return 0;

    let discountAmount = 0;

    if (promotion.promotionType?.type === "percentage") {
      // Percentage discount
      const discountPercentage = parseFloat(promotion.discount.toString().replace('%', ''));
      discountAmount = totalPrice * (discountPercentage / 100);
    } else if (promotion.promotionType?.type === "amount") {
      // Fixed amount discount
      discountAmount = parseFloat(promotion.discount.toString());
    } else {
      // Fallback: try to parse discount format
      const discountStr = promotion.discount.toString();
      if (discountStr.includes('%')) {
        const discountPercentage = parseFloat(discountStr.replace('%', ''));
        discountAmount = totalPrice * (discountPercentage / 100);
      } else {
        discountAmount = parseFloat(discountStr);
      }
    }

    // Ensure discount doesn't exceed total
    return Math.min(discountAmount, totalPrice);
  };

  const getPromotionIcon = (promotion: Promotion) => {
    if (promotion.promotionType?.type === "percentage") {
      return <Percent className="w-5 h-5" />;
    } else if (promotion.promotionType?.type === "amount") {
      return <DollarSign className="w-5 h-5" />;
    } else {
      return <Tag className="w-5 h-5" />;
    }
  };

  const getPromotionTypeLabel = (promotion: Promotion) => {
    if (promotion.promotionType?.type === "percentage") {
      return "Percentage Off";
    } else if (promotion.promotionType?.type === "amount") {
      return "Fixed Amount";
    } else {
      return "Promotion";
    }
  };

  const formatDiscountDisplay = (promotion: Promotion) => {
    const discountValue = parseFloat(promotion.discount.toString().replace('%', ''));
    
    if (promotion.promotionType?.type === "percentage") {
      return `${discountValue}%`;
    } else if (promotion.promotionType?.type === "amount") {
      return `${discountValue.toLocaleString()} VNĐ`;
    } else {
      // Fallback based on format
      const discountStr = promotion.discount.toString();
      if (discountStr.includes('%')) {
        return discountStr;
      } else {
        return `${discountValue.toLocaleString()} VNĐ`;
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-gray-900/50 to-gray-800/50 rounded-2xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Select Promotion</h2>
            <p className="text-gray-400">Save with special offers</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-4 py-2 border border-gray-600 hover:border-gray-500 text-white rounded-xl transition-all duration-200"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            {selectedPromotion && (
              <button
                onClick={() => handlePromotionSelect(null)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-600 hover:border-gray-500 text-gray-300 rounded-xl transition-all duration-200"
              >
                <User className="h-4 w-4" />
                Remove Promotion
              </button>
            )}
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

      {/* User Points Display */}
      {userScore !== null && (
        <div className="bg-gradient-to-br from-amber-900/20 to-yellow-900/20 rounded-2xl p-6 border border-amber-700/30">
          <div className="flex items-center gap-3 mb-4">
            <Star className="w-6 h-6 text-amber-400" />
            <h3 className="text-xl font-bold text-white">Member Points</h3>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Current Points:</span>
            <span className="text-amber-400 font-bold text-2xl">{userScore.toLocaleString()} points</span>
          </div>
          <p className="text-amber-300 text-sm mt-2">
            Use points to redeem special offers
          </p>
        </div>
      )}

      {/* Price Summary Card */}
      <div className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 rounded-2xl p-6 border border-blue-700/30">
        <div className="flex items-center gap-3 mb-4">
          <TrendingDown className="w-6 h-6 text-blue-400" />
          <h3 className="text-xl font-bold text-white">Payment Summary</h3>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Original Price:</span>
            <span className="text-white font-bold text-xl">{totalPrice.toLocaleString()} VND</span>
          </div>
          
          {selectedPromotion && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Selected Promotion:</span>
                <span className="text-blue-400 font-medium">{selectedPromotion.title}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Discount Amount:</span>
                <span className="text-green-400 font-bold">-{calculateDiscountAmount(selectedPromotion).toLocaleString()} VND</span>
              </div>
              <div className="h-px bg-gray-600 my-3"></div>
              <div className="flex items-center justify-between">
                <span className="text-white font-bold">Final Price:</span>
                <span className="text-green-400 font-bold text-2xl">
                  {(totalPrice - calculateDiscountAmount(selectedPromotion)).toLocaleString()} VND
                </span>
              </div>
              <div className="bg-green-500/20 rounded-lg p-3 mt-4">
                <p className="text-green-300 text-sm text-center">
                  🎉 You save {calculateDiscountAmount(selectedPromotion).toLocaleString()} VND with this promotion!
                </p>
              </div>
            </>
          )}
          
          {!selectedPromotion && (
            <div className="bg-gray-700/30 rounded-lg p-3">
              <p className="text-gray-400 text-sm text-center">
                Select a promotion to receive offers
              </p>
            </div>
          )}
        </div>
      </div>


      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-16">
          <div className="bg-gray-800/50 rounded-2xl p-8 max-w-md mx-auto border border-gray-700/50">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-400">Loading promotions...</p>
          </div>
        </div>
      )}

      {/* Promotions Grid */}
      {!isLoading && availablePromotions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Available Promotions */}
          {availablePromotions.map((promotion) => {
            const discountAmount = calculateDiscountAmount(promotion);
            const finalPrice = totalPrice - discountAmount;
            const isSelected = selectedPromotion?.id === promotion.id;
            const isAvailable = isPromotionAvailable(promotion);
            const isLocked = !isAvailable;
            
            return (
              <div 
                key={promotion.id}
                onClick={() => isAvailable && handlePromotionSelect(promotion)}
                className={`group transition-all duration-300 relative ${
                  isLocked 
                    ? 'cursor-not-allowed opacity-60' 
                    : isSelected 
                      ? 'cursor-pointer ring-2 ring-green-500 scale-105' 
                      : 'cursor-pointer hover:scale-105'
                }`}
              >
                <div className={`bg-gradient-to-br rounded-2xl p-6 border transition-all duration-300 relative ${
                  isLocked
                    ? 'from-gray-800/30 to-gray-900/30 border-gray-800/50'
                    : isSelected
                      ? 'from-green-900/50 to-emerald-900/50 border-green-500/50 shadow-lg shadow-green-500/20'
                      : 'from-gray-900/70 to-gray-800/70 border-gray-700/50 hover:border-gray-600/50'
                }`}>
                  
                  {/* Lock Overlay */}
                  {isLocked && (
                    <div className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center">
                      <div className="text-center">
                        <Lock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-400 text-sm font-medium">
                          Need {promotion.exchange?.toLocaleString()} points
                        </p>
                        <p className="text-gray-500 text-xs">
                          You have {userScore?.toLocaleString() || 0} points
                        </p>
                      </div>
                    </div>
                  )}
                  {/* Selected Badge */}
                  {isSelected && (
                    <div className="absolute top-3 right-3 bg-green-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                      ✓ Selected
                    </div>
                  )}
                  
                  {/* Discount Badge */}
                  <div className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                    {formatDiscountDisplay(promotion)}
                  </div>
                  
                  {/* Icon & Header */}
                  <div className="flex items-center gap-3 mb-4 mt-6">
                    <div className={`p-3 rounded-xl ${
                      isSelected ? 'bg-green-600/30' : 'bg-gray-700/50'
                    }`}>
                      <div className={`${
                        isSelected ? 'text-green-400' : 'text-gray-400'
                      }`}>
                        {getPromotionIcon(promotion)}
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className={`font-bold text-lg leading-tight ${
                        isSelected ? 'text-green-300' : 'text-white'
                      }`}>
                        {promotion.title}
                      </h3>
                      <p className="text-gray-400 text-sm">
                        {getPromotionTypeLabel(promotion)}
                      </p>
                    </div>
                  </div>
                  
                  {/* Description */}
                  {promotion.detail && (
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                      {promotion.detail}
                    </p>
                  )}
                  
                  {/* Points Requirement */}
                  {promotion.exchange && promotion.exchange > 0 && (
                    <div className={`flex items-center gap-2 mb-4 p-2 rounded-lg ${
                      isAvailable 
                        ? 'bg-amber-500/20 border border-amber-500/30' 
                        : 'bg-red-500/20 border border-red-500/30'
                    }`}>
                      <Star className={`w-4 h-4 ${isAvailable ? 'text-amber-400' : 'text-red-400'}`} />
                      <div className="flex-1">
                        <span className={`text-sm font-medium ${isAvailable ? 'text-amber-300' : 'text-red-300'}`}>
                          Need {promotion.exchange.toLocaleString()} points
                        </span>
                        {!isAvailable && (
                          <p className="text-red-400 text-xs mt-1">
                            You need {(promotion.exchange - (userScore || 0)).toLocaleString()} more points
                          </p>
                        )}
                      </div>
                      {isAvailable && (
                        <Badge variant="outline" className="bg-green-600/20 text-green-300 border-green-500/50 text-xs">
                          Eligible
                        </Badge>
                      )}
                    </div>
                  )}
                  
                  {/* Price Calculation */}
                  <div className="space-y-3 pt-4 border-t border-gray-600/30">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Original Price:</span>
                      <span className="text-gray-400 line-through">
                        {totalPrice.toLocaleString()} VND
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Discount:</span>
                      <span className="text-red-400 font-bold">
                        -{discountAmount.toLocaleString()} VND
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white font-bold">Final Price:</span>
                      <span className={`font-bold text-xl ${
                        isSelected ? 'text-green-400' : 'text-white'
                      }`}>
                        {finalPrice.toLocaleString()} VND
                      </span>
                    </div>
                    
                    {/* Savings Highlight */}
                    <div className="bg-green-500/20 rounded-lg p-3 mt-3">
                      <p className="text-green-300 text-sm text-center font-medium">
                        💰 Save {discountAmount.toLocaleString()} VND
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* No Promotions Available */}
      {!isLoading && availablePromotions.length === 0 && !error && (
        <div className="text-center py-16">
          <div className="bg-gray-800/50 rounded-2xl p-8 max-w-md mx-auto border border-gray-700/50">
            <Gift className="w-16 h-16 text-gray-500 mx-auto mb-6" />
            <h3 className="text-xl font-bold text-white mb-2">No Promotions Available</h3>
            <p className="text-gray-400 mb-6">
              There are currently no active promotions. You can continue with the original price.
            </p>
            
            {/* Auto-select no promotion */}
            <div 
              onClick={() => handlePromotionSelect(null)}
              className="cursor-pointer group"
            >
              <div className="bg-gradient-to-br from-blue-900/50 to-purple-900/50 rounded-2xl p-6 border border-blue-500/50 transition-all duration-300 hover:scale-105">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-blue-600/30 rounded-xl">
                    <User className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-blue-300">Continue to Payment</h4>
                    <p className="text-gray-400 text-sm">Pay original price</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Total Amount:</span>
                  <span className="text-white font-bold text-xl">
                    {totalPrice.toLocaleString()} VND
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="text-center py-16">
          <div className="bg-red-900/20 rounded-2xl p-8 max-w-md mx-auto border border-red-700/50">
            <div className="w-16 h-16 bg-red-600/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Gift className="w-8 h-8 text-red-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Failed to Load Promotions</h3>
            <p className="text-red-300 mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl transition-colors duration-200"
            >
              Try Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
} 
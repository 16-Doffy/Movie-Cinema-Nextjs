"use client";

import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  User,
  Star,
  Award,
  Crown,
  CheckCircle2,
  AlertCircle,
  Gift,
  Zap,
  Loader2,
  QrCode,
} from "lucide-react";
import { userManagementApi, promotionsApi } from "@/api";
import { Promotion } from "@/api/types";
import {
  validatePromotionForUse,
  filterAvailablePromotions,
} from "@/utils/promotionUtils";
import { SimpleQRScanner } from "../SimpleQRScanner";
import ReactDOM from "react-dom";

interface MemberBenefitsProps {
  customerId: string;
  onCustomerIdChange: (customerId: string) => void;
  onPromotionSelect: (promotion: Promotion | null) => void;
  selectedPromotion: Promotion | null;
  originalPromotionId?: string; // For repayment mode - auto-select the original promotion
}

interface UserScore {
  userScore: number;
  username?: string;
  email?: string;
}

export function MemberBenefits({
  customerId,
  onCustomerIdChange,
  onPromotionSelect,
  selectedPromotion,
  originalPromotionId,
}: MemberBenefitsProps) {
  const [userScore, setUserScore] = useState<UserScore | null>(null);
  const [availablePromotions, setAvailablePromotions] = useState<Promotion[]>(
    []
  );
  const [isLoadingScore, setIsLoadingScore] = useState(false);
  const [isLoadingPromotions, setIsLoadingPromotions] = useState(false);
  const [scoreError, setScoreError] = useState<string | null>(null);
  const [showQRScanner, setShowQRScanner] = useState(false);

  // Fetch user score when customer ID changes
  useEffect(() => {
    const fetchUserScore = async () => {
      if (!customerId.trim()) {
        setUserScore(null);
        setAvailablePromotions([]);
        setScoreError(null);
        onPromotionSelect(null);
        return;
      }

      setIsLoadingScore(true);
      setScoreError(null);

      try {
        const user = await userManagementApi.getUserById(customerId);

        if (user && user.score !== undefined) {
          setUserScore({
            userScore: user.score,
            username: user.username,
            email: user.email,
          });

          // Fetch available promotions based on user score
          await fetchAvailablePromotions(user.score);
        } else {
          setScoreError("Customer not found or no score available");
          setUserScore(null);
          setAvailablePromotions([]);
          onPromotionSelect(null);
        }
      } catch (error) {
        console.error("Error fetching user score:", error);
        setScoreError("Failed to fetch customer information");
        setUserScore(null);
        setAvailablePromotions([]);
        onPromotionSelect(null);
      } finally {
        setIsLoadingScore(false);
      }
    };

    const timeoutId = setTimeout(fetchUserScore, 500); // Debounce API calls
    return () => clearTimeout(timeoutId);
  }, [customerId, onPromotionSelect]);

  // Fetch available promotions based on user score
  const fetchAvailablePromotions = async (score: number) => {
    setIsLoadingPromotions(true);

    try {
      // Get access token (you might need to adjust this based on your auth implementation)
      const token = localStorage.getItem("accessToken") || "";

      const response = await promotionsApi.getAll(token, {
        is_active: true,
        exchangeTo: score,
        exchangeFrom: 0,
        take: 50,
      });

      // Filter out promotions that are not currently available
      const availablePromotions = filterAvailablePromotions(response.data);
      setAvailablePromotions(availablePromotions);
      
      // Auto-select original promotion if provided and not already selected
      if (originalPromotionId && !selectedPromotion) {
        const originalPromotion = availablePromotions.find(
          (p) => p.id.toString() === originalPromotionId
        );
        if (originalPromotion) {
          console.log("=== AUTO-SELECTING ORIGINAL PROMOTION ===");
          console.log("Original promotion ID:", originalPromotionId);
          console.log("Found promotion:", originalPromotion);
          console.log("==========================");
          onPromotionSelect(originalPromotion);
        }
      }
    } catch (error) {
      console.error("Error fetching promotions:", error);
      setAvailablePromotions([]);
    } finally {
      setIsLoadingPromotions(false);
    }
  };

  const handlePromotionChange = (promotionId: string) => {
    if (promotionId === "") {
      onPromotionSelect(null);
    } else {
      const promotion = availablePromotions.find(
        (p) => p.id.toString() === promotionId
      );

      if (promotion) {
        try {
          validatePromotionForUse(promotion);
          onPromotionSelect(promotion);
        } catch (error) {
          alert(
            `Promotion validation failed: ${
              error instanceof Error ? error.message : "Unknown error"
            }`
          );
          // Reset to no promotion if validation fails
          onPromotionSelect(null);
        }
      } else {
        onPromotionSelect(null);
      }
    }
  };

  // Handler for QR scan success
  const handleQRScanSuccess = (result: any) => {
    if (typeof result === "string") {
      onCustomerIdChange(result);
    } else if (result && result.qrCode) {
      onCustomerIdChange(result.qrCode);
    }
    setShowQRScanner(false);
  };

  return (
    <>
      <Card className="p-6 border border-purple-500/30 backdrop-blur-xl shadow-xl shadow-purple-500/10 rounded-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-purple-600/20 to-purple-700/20 border border-purple-500/30 shadow-lg shadow-purple-500/25">
              <User className="h-6 w-6 text-purple-400" />
            </div>
            <div>
              <h3 className="text-purple-300 font-bold text-xl">
                Member Benefits
              </h3>
              <p className="text-purple-200/80 text-sm">
                Earn points and enjoy exclusive rewards
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 text-yellow-400 animate-pulse" />
            <Crown className="h-5 w-5 text-purple-400 animate-bounce-slow" />
          </div>
        </div>

        <div className="space-y-4">
          {/* Customer ID Input */}
          <div className="space-y-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  type="text"
                  placeholder="Enter customer ID to earn member points..."
                  value={customerId}
                  onChange={(e) => onCustomerIdChange(e.target.value)}
                  className="bg-gray-800/50 border-purple-500/30 text-white placeholder-gray-400 focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30 transition-all duration-300 py-3 text-lg rounded-xl pr-10"
                  disabled={isLoadingScore}
                />
                {isLoadingScore && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <Loader2 className="h-5 w-5 text-purple-400 animate-spin" />
                  </div>
                )}
              </div>
              {/* QR Scan Button */}
              <button
                type="button"
                className="p-3 rounded-xl bg-gradient-to-br from-purple-600/20 to-purple-700/20 border border-purple-500/30 shadow-lg hover:bg-purple-600/30 transition-all duration-200 flex items-center justify-center"
                onClick={() => setShowQRScanner(true)}
                disabled={isLoadingScore}
                title="Scan QR code for customer ID"
              >
                <QrCode className="w-6 h-6 text-purple-400" />
              </button>
            </div>

            {/* Score Status Display */}
            {userScore && (
              <div className="p-4 rounded-xl border border-green-500/30 bg-gradient-to-r from-green-500/10 to-emerald-600/10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500/20 rounded-lg">
                    <CheckCircle2 className="h-5 w-5 text-green-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-green-300 font-semibold">
                      Member Found!
                    </p>
                    <p className="text-green-200 text-sm">
                      {userScore.username && userScore.username}
                      {userScore.email && ` (${userScore.email})`}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Star className="h-4 w-4 text-yellow-400" />
                      <span className="text-yellow-300 font-bold">
                        {userScore.userScore} points available
                      </span>
                    </div>
                  </div>
                  <Award className="h-6 w-6 text-yellow-400 animate-pulse" />
                </div>
              </div>
            )}

            {scoreError && (
              <div className="p-4 rounded-xl border border-red-500/30 bg-gradient-to-r from-red-500/10 to-red-600/10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-500/20 rounded-lg">
                    <AlertCircle className="h-5 w-5 text-red-400" />
                  </div>
                  <div>
                    <p className="text-red-300 font-semibold">Error</p>
                    <p className="text-red-200 text-sm">{scoreError}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Promotion Selection */}
          {userScore && availablePromotions.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Gift className="h-5 w-5 text-amber-400" />
                <h4 className="text-amber-300 font-semibold">
                  Available Promotions
                </h4>
                {isLoadingPromotions && (
                  <Loader2 className="h-4 w-4 text-amber-400 animate-spin" />
                )}
              </div>

              <div className="space-y-2">
                <select
                  value={selectedPromotion?.id.toString() || ""}
                  onChange={(e) => handlePromotionChange(e.target.value)}
                  className="w-full bg-gray-800/50 border border-amber-500/30 text-white rounded-xl py-3 px-4 focus:border-amber-400 focus:ring-2 focus:ring-amber-500/30 transition-all duration-300"
                  disabled={isLoadingPromotions}
                >
                  <option value="">Select a promotion (optional)</option>
                  {availablePromotions.map((promotion) => (
                    <option key={promotion.id} value={promotion.id.toString()}>
                      {promotion.title} - {promotion.exchange} pts required
                      {promotion.discount &&
                        promotion.promotionType?.type === "percentage" &&
                        ` (${parseFloat(promotion.discount.toString()).toFixed(0)}%)`}
                      {promotion.discount &&
                        promotion.promotionType?.type === "amount" &&
                        ` (${parseFloat(promotion.discount.toString()).toLocaleString('vi-VN')}₫)`}
                      {promotion.discount &&
                        !promotion.promotionType?.type &&
                        ` (${promotion.discount})`}
                    </option>
                  ))}
                </select>

                {selectedPromotion && (
                  <div className="p-4 rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-yellow-600/10">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-amber-500/20 rounded-lg">
                        <Zap className="h-5 w-5 text-amber-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-amber-300 font-semibold">
                          {selectedPromotion.title}
                        </p>
                        <p className="text-amber-200 text-sm mt-1">
                          {selectedPromotion.detail}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs">
                          <span className="text-amber-200">
                            Points required: {selectedPromotion.exchange}
                          </span>
                          {selectedPromotion.discount &&
                            selectedPromotion.promotionType?.type ===
                              "percentage" && (
                              <span className="text-green-300 font-bold">
                                {parseFloat(selectedPromotion.discount.toString()).toFixed(0)}%
                              </span>
                            )}
                          {selectedPromotion.discount &&
                            selectedPromotion.promotionType?.type ===
                              "amount" && (
                              <span className="text-green-300 font-bold">
                                {parseFloat(selectedPromotion.discount.toString()).toLocaleString('vi-VN')}₫
                              </span>
                            )}
                          {selectedPromotion.discount &&
                            !selectedPromotion.promotionType?.type && (
                              <span className="text-green-300 font-bold">
                                {selectedPromotion.discount}
                              </span>
                            )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* No promotions available message */}
          {userScore &&
            availablePromotions.length === 0 &&
            !isLoadingPromotions && (
              <div className="p-4 rounded-xl border border-gray-500/30 bg-gradient-to-r from-gray-500/10 to-gray-600/10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-500/20 rounded-lg">
                    <Gift className="h-5 w-5 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-gray-300 font-semibold">
                      No Promotions Available
                    </p>
                    <p className="text-gray-400 text-sm">
                      No promotions match your current point balance (
                      {userScore.userScore} pts)
                    </p>
                  </div>
                </div>
              </div>
            )}
        </div>
      </Card>
      {typeof window !== "undefined" &&
        showQRScanner &&
        ReactDOM.createPortal(
          <SimpleQRScanner
            onClose={() => setShowQRScanner(false)}
            onScanSuccess={handleQRScanSuccess}
          />,
          document.body
        )}
    </>
  );
}

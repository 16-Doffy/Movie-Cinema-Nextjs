import { Promotion } from "@/api/types";

export interface PromotionAvailability {
  available: boolean;
  status: string;
  reason?: string;
}

/**
 * Check if a promotion is currently available based on time constraints and active status
 * @param promotion - The promotion to check
 * @returns Object containing availability status and reason
 */
export const isPromotionAvailable = (promotion: Promotion): PromotionAvailability => {
  const now = new Date().getTime();
  
  // Check if promotion is active
  if (!promotion.is_active) {
    return { available: false, status: "inactive", reason: "Promotion is not active" };
  }
  
  // Check start time
  const startTime = typeof promotion.start_time === "string" 
    ? new Date(promotion.start_time).getTime() 
    : promotion.start_time ?? 0;
  
  if (startTime > 0 && now < startTime) {
    return { available: false, status: "upcoming", reason: "Promotion has not started yet" };
  }
  
  // Check end time
  const endTime = typeof promotion.end_time === "string" 
    ? new Date(promotion.end_time).getTime() 
    : promotion.end_time ?? Date.now() + 86400000;
  
  if (endTime > 0 && now > endTime) {
    return { available: false, status: "expired", reason: "Promotion has expired" };
  }
  
  return { available: true, status: "active" };
};

/**
 * Filter an array of promotions to only include currently available ones
 * @param promotions - Array of promotions to filter
 * @returns Array of currently available promotions
 */
export const filterAvailablePromotions = (promotions: Promotion[]): Promotion[] => {
  return promotions.filter(promotion => isPromotionAvailable(promotion).available);
};

/**
 * Validate a promotion before use and throw an error if not available
 * @param promotion - The promotion to validate
 * @throws Error if promotion is not available
 */
export const validatePromotionForUse = (promotion: Promotion): void => {
  const availability = isPromotionAvailable(promotion);
  if (!availability.available) {
    throw new Error(`Promotion is not available: ${availability.reason}`);
  }
};

/**
 * Get promotion status with color and icon information
 * @param promotion - The promotion to get status for
 * @returns Object with status, color, and icon information
 */
export const getPromotionStatus = (promotion: Promotion) => {
  const availability = isPromotionAvailable(promotion);
  
  switch (availability.status) {
    case "active":
      return { status: "active", color: "text-green-600", icon: "CheckCircle" };
    case "inactive":
      return { status: "inactive", color: "text-red-600", icon: "XCircle" };
    case "upcoming":
      return { status: "upcoming", color: "text-blue-600", icon: "Clock" };
    case "expired":
      return { status: "expired", color: "text-gray-500", icon: "XCircle" };
    default:
      return { status: "unknown", color: "text-gray-500", icon: "HelpCircle" };
  }
}; 
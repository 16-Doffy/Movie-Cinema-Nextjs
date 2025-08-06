import { Promotion } from "../../api/types";
import {
  CheckCircle,
  Clock,
  XCircle,
  Trash2,
  Edit2,
  Calendar,
  RotateCcw,
  Gift,
} from "lucide-react";

interface PromotionCardProps {
  promotion: Promotion;
  onEdit: (promotion: Promotion) => void;
  onDelete: (promotionId: string) => void;
  onRestore?: (promotionId: string) => void;
  actionLoading?: {
    create: boolean;
    update: boolean;
    delete: string | null;
    restore?: string | null;
  };
}

const PromotionCard = ({
  promotion,
  onEdit,
  onDelete,
  onRestore,
  actionLoading,
}: PromotionCardProps) => {
  const getStatus = (startTime: number, endTime: number, isActive: boolean) => {
    const now = new Date().getTime();

    if (!isActive) {
      return { status: "inactive", color: "text-red-600", icon: XCircle };
    }

    if (now < startTime)
      return { status: "upcoming", color: "text-blue-600", icon: Clock };
    if (now > endTime)
      return { status: "expired", color: "text-gray-500", icon: XCircle };
    return { status: "active", color: "text-green-600", icon: CheckCircle };
  };

  // Helper function to format discount value
  const formatDiscountValue = (discount: string | number): string => {
    const numValue = Number(discount);
    if (isNaN(numValue)) return String(discount);

    // Remove decimals if it's a whole number
    if (numValue % 1 === 0) {
      return Math.floor(numValue).toString();
    }

    // Keep decimals if they're not .00
    return numValue.toString();
  };

  // Helper function to format VND amounts with thousands separator
  const formatVNDAmount = (amount: string | number): string => {
    const numValue = Number(amount);
    if (isNaN(numValue)) return String(amount);

    const wholeNumber = Math.floor(numValue);
    return wholeNumber.toLocaleString("vi-VN");
  };

  const startTime =
    typeof promotion.start_time === "string"
      ? new Date(promotion.start_time).getTime()
      : promotion.start_time ?? 0;
  const endTime =
    typeof promotion.end_time === "string"
      ? new Date(promotion.end_time).getTime()
      : promotion.end_time ?? Date.now() + 86400000;

  const {
    status,
    color,
    icon: StatusIcon,
  } = getStatus(startTime, endTime, promotion.is_active);

  const promotionType = promotion.promotionType;

  // Loading states
  const isDeleting = actionLoading?.delete === promotion.id.toString();
  const isRestoring = actionLoading?.restore === promotion.id.toString();

  // Format discount display similar to payment page
  const formatDiscount = () => {
    const discountValue = parseFloat(String(promotion.discount ?? "0"));
    if (promotionType?.type === "percentage") {
      return `${discountValue.toFixed(0)}% off`;
    } else {
      return `${discountValue.toLocaleString()} ₫ off`;
    }
  };

  return (
    <div className="glass-effect rounded-xl p-6 hover-lift animate-fade-in hover:glass-effect-neon transition-all duration-300">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <StatusIcon className={`w-5 h-5 ${color}`} />
          <span className={`text-sm font-medium capitalize ${color}`}>
            {status}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(promotion)}
            aria-label="Edit Promotion"
            className="p-2 text-muted-foreground hover:text-primary transition-colors duration-200"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          {status === "inactive" ? (
            <button
              onClick={() => onRestore?.(promotion.id.toString())}
              aria-label="Restore Promotion"
              disabled={isRestoring || !onRestore}
              className={`p-2 transition-colors duration-200 ${
                isRestoring || !onRestore
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-muted-foreground hover:text-green-600"
              }`}
            >
              {isRestoring ? (
                <div className="w-4 h-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <RotateCcw className="w-4 h-4" />
              )}
            </button>
          ) : (
            <button
              onClick={() => onDelete(promotion.id.toString())}
              aria-label="Delete Promotion"
              disabled={isDeleting}
              className={`p-2 transition-colors duration-200 ${
                isDeleting
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-muted-foreground hover:text-destructive"
              }`}
            >
              {isDeleting ? (
                <div className="w-4 h-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      </div>
      
      <h2 className="text-xl font-bold text-foreground mb-2 line-clamp-2">
        {promotion.title}
      </h2>
      
      {promotion.detail && (
        <p className="text-muted-foreground mb-4 line-clamp-3 text-sm">
          {promotion.detail}
        </p>
      )}

      <div className="space-y-3">
        {/* Promotion Code */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Code:</span>
          <span className="font-mono text-sm font-semibold text-primary bg-primary/10 px-2 py-1 rounded">
            {promotion.code}
          </span>
        </div>

        {/* Discount Display */}
        <div className="flex items-center gap-2">
          <Gift className="w-4 h-4 text-primary" />
          <span className="font-semibold text-primary text-lg">
            {formatDiscount()}
          </span>
        </div>

        {/* Exchange Points */}
        {promotion.exchange > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Exchange:</span>
            <span className="font-semibold text-yellow-600">
              {promotion.exchange} points
            </span>
          </div>
        )}

        {/* Promotion Type */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Type:</span>
          <span className={`text-sm font-medium px-2 py-1 rounded ${
            promotionType?.type === "percentage" 
              ? "bg-blue-100 text-blue-800" 
              : "bg-green-100 text-green-800"
          }`}>
            {promotionType?.type === "percentage" ? "Percentage" : "Amount"}
          </span>
        </div>

        {/* Date Range */}
        {promotion.start_time && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>
              {new Date(promotion.start_time).toLocaleDateString()} -{" "}
              {promotion.end_time
                ? new Date(promotion.end_time).toLocaleDateString()
                : "Ongoing"}
            </span>
          </div>
        )}

        {/* Active Status */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Status:</span>
          <span className={`text-sm font-medium px-2 py-1 rounded ${
            promotion.is_active 
              ? "bg-green-100 text-green-800" 
              : "bg-red-100 text-red-800"
          }`}>
            {promotion.is_active ? "Active" : "Inactive"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PromotionCard;

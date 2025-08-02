import { Promotion } from "../../api/types";
import {
  CheckCircle,
  Clock,
  XCircle,
  Trash2,
  Edit2,
  Calendar,
} from "lucide-react";

interface PromotionCardProps {
  promotion: Promotion;
  onEdit: (promotion: Promotion) => void;
  onDelete: (promotionId: string) => void;
}

const PromotionCard = ({ promotion, onEdit, onDelete }: PromotionCardProps) => {
  const getStatus = (startTime: number, endTime: number, isActive: boolean) => {
    const now = new Date().getTime();

    // Use is_active field as primary status indicator
    if (!isActive) {
      return { status: "inactive", color: "text-red-600", icon: XCircle };
    }

    // Then check time-based status for active promotions
    if (now < startTime)
      return { status: "upcoming", color: "text-blue-600", icon: Clock };
    if (now > endTime)
      return { status: "expired", color: "text-gray-500", icon: XCircle };
    return { status: "active", color: "text-green-600", icon: CheckCircle };
  };

  // Convert times to numbers if they're strings, handle null values
  const startTime =
    typeof promotion.start_time === "string"
      ? new Date(promotion.start_time).getTime()
      : promotion.start_time ?? 0;
  const endTime =
    typeof promotion.end_time === "string"
      ? new Date(promotion.end_time).getTime()
      : promotion.end_time ?? Date.now() + 86400000; // Default to tomorrow if null

  const {
    status,
    color,
    icon: StatusIcon,
  } = getStatus(startTime, endTime, promotion.is_active);

  // Get the promotion type from the promotion object
  const promotionType = promotion.promotionType;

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
            className={`p-2 transition-colors duration-200 ${
              status === "inactive"
                ? "text-gray-400 cursor-not-allowed"
                : "text-muted-foreground hover:text-primary"
            }`}
            disabled={status === "inactive"}
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(promotion.id.toString())}
            aria-label="Delete Promotion"
            className={`p-2 transition-colors duration-200 ${
              status === "inactive"
                ? "text-gray-400 cursor-not-allowed"
                : "text-muted-foreground hover:text-destructive"
            }`}
            disabled={status === "inactive"}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      <h2 className="text-xl font-bold text-foreground mb-2 line-clamp-2">
        {promotion.title}
      </h2>
      <p className="text-muted-foreground mb-4 line-clamp-3 text-sm">
        {promotion.detail}
      </p>
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-primary text-lg">
            {promotionType?.type === "percentage"
              ? `Discount: ${promotion.discount}%`
              : `Amount: ${promotion.discount} VND`}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-primary text-lg">
            Exchange: {promotion.exchange} {"points"}
          </span>
        </div>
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
      </div>
    </div>
  );
};

export default PromotionCard;

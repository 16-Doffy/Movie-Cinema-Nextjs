import { Promotion } from "../../types/index";
import {
  CheckCircle,
  Clock,
  XCircle,
  Trash2,
  Edit2,
  Calendar,
  Infinity,
} from "lucide-react";

interface PromotionCardProps {
  promotion: Promotion;
  onEdit: (promotion: Promotion) => void;
  onDelete: (promotionId: number) => void;
}

const PromotionCard = ({ promotion, onEdit, onDelete }: PromotionCardProps) => {
  const getStatus = (startTime: string | null, endTime: string | null) => {
    // Check if promotion is permanent (no start or end time)
    if (!startTime || !endTime) {
      return {
        status: "permanent",
        color: "text-purple-600",
        icon: Infinity,
      };
    }

    const now = new Date().getTime();
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();

    if (now < start)
      return { status: "upcoming", color: "text-blue-600", icon: Clock };
    if (now > end)
      return { status: "expired", color: "text-gray-500", icon: XCircle };
    return { status: "active", color: "text-green-600", icon: CheckCircle };
  };

  const {
    status,
    color,
    icon: StatusIcon,
  } = getStatus(
    promotion.start_time !== null && typeof promotion.start_time !== "string"
      ? promotion.start_time.toString()
      : promotion.start_time,
    promotion.end_time !== null && typeof promotion.end_time !== "string"
      ? promotion.end_time.toString()
      : promotion.end_time
  );

  const formatDateRange = () => {
    // Handle permanent promotions
    if (!promotion.start_time || !promotion.end_time) {
      return "Permanent promotion";
    }

    // Handle regular promotions with dates
    const startDate = new Date(promotion.start_time).toLocaleDateString();
    const endDate = new Date(promotion.end_time).toLocaleDateString();
    return `${startDate} - ${endDate}`;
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
          <button
            onClick={() => onDelete(promotion.id)}
            aria-label="Delete Promotion"
            className="p-2 text-muted-foreground hover:text-destructive transition-colors duration-200"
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
          <span className="text-sm text-foreground">
            <span className="font-semibold text-primary text-lg">
              {promotion.discount}%
            </span>{" "}
            off
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="w-4 h-4" />
          <span>{formatDateRange()}</span>
        </div>
      </div>
    </div>
  );
};

export default PromotionCard;

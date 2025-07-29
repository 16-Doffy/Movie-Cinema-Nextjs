import { Promotion } from "../../../api/types";
import { CheckCircle, Clock, XCircle, Calendar, Tag } from "lucide-react";

interface PromotionCardProps {
  promotion: Promotion;
}

export default function PromotionCard({ promotion }: PromotionCardProps) {
  const getStatus = (startTime: string | null, endTime: string | null, isActive: boolean) => {
    if (!startTime || !endTime) return { status: "inactive", color: "text-red-600", icon: XCircle };
    
    const now = new Date().getTime();
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();

    // Use is_active field as primary status indicator
    if (!isActive) {
      return { status: "inactive", color: "text-red-600", icon: XCircle };
    }

    // Then check time-based status for active promotions
    if (now < start)
      return { status: "upcoming", color: "text-blue-600", icon: Clock };
    if (now > end)
      return { status: "expired", color: "text-gray-500", icon: XCircle };
    return { status: "active", color: "text-green-600", icon: CheckCircle };
  };

  const { status, color, icon: StatusIcon } = getStatus(
    promotion.start_time,
    promotion.end_time,
    promotion.is_active
  );

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getDiscountText = () => {
    if (promotion.promotion_type_id === 1) {
      // Percentage
      return `${promotion.discount}%`;
    } else {
      // Fixed amount
      return `${Number(promotion.discount).toLocaleString("vi-VN")} VND`;
    }
  };

  return (
    <div className="glass-effect rounded-xl p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 animate-fade-in">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-2">
          <Tag className="w-5 h-5 text-primary" />
          <span className="text-sm font-medium uppercase tracking-wider text-primary">
            Mã: {promotion.code}
          </span>
        </div>
        <div className={`flex items-center gap-1 ${color}`}>
          <StatusIcon className="w-4 h-4" />
          <span className="text-xs font-medium capitalize">
            {status === "active" ? "Đang áp dụng" : 
             status === "upcoming" ? "Sắp diễn ra" : 
             "Đã kết thúc"}
          </span>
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
            {"Giảm giá: "}
            <span className="font-semibold text-primary text-lg">
              {getDiscountText()}
            </span>
          </span>
        </div>
        
        {promotion.start_time && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>
              {formatDate(promotion.start_time)} - {formatDate(promotion.end_time)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
import { Tag } from "lucide-react";

export default function PromotionsEmptyState() {
  return (
    <div className="glass-effect rounded-xl p-12 text-center animate-fade-in">
      <Tag className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
      <h3 className="text-xl font-medium text-foreground mb-2">
        Hiện tại không có khuyến mãi nào
      </h3>
      <p className="text-muted-foreground mb-6">
        Vui lòng quay lại sau để xem các khuyến mãi mới nhất
      </p>
    </div>
  );
}
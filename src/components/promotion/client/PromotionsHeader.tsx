import { Tag } from "lucide-react";

export default function PromotionsHeader() {
  return (
    <div className="glass-effect-ultra rounded-2xl p-4 sm:p-6 lg:p-8 animate-fade-in-up mb-8">
      <div className="flex flex-col gap-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
              Khuyến Mãi
            </h1>
            <p className="text-muted-foreground text-base sm:text-lg">
              Khám phá các ưu đãi và khuyến mãi đặc biệt dành cho bạn
            </p>
          </div>

          <div className="animate-float hidden sm:block">
            <Tag className="w-12 h-12 sm:w-16 sm:h-16 text-primary opacity-80" />
          </div>
        </div>
      </div>
    </div>
  );
}
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

interface UserBookingHeaderProps {
  onReset: () => void;
}

export const UserBookingHeader = ({ onReset }: UserBookingHeaderProps) => {
  return (
    <div className="relative">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-blue-800/10 rounded-2xl blur-xl"></div>
      <div className="relative bg-gray-900/60 backdrop-blur-sm border border-blue-900/50 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-blue-100 to-blue-200 bg-clip-text text-transparent">
                Đặt vé xem phim
              </h1>
              <div className="flex items-center gap-4 mt-2">
                <p className="text-gray-300 text-lg">
                  Chọn phim, ghế và thanh toán trực tuyến
                </p>
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={onReset}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600/20 to-blue-800/20 border-blue-500/50 hover:bg-gradient-to-r hover:from-blue-600/30 hover:to-blue-800/30 transition-all duration-300 backdrop-blur-sm"
          >
            <RefreshCw className="h-4 w-4" />
            Đặt vé mới
          </Button>
        </div>
      </div>
    </div>
  );
}; 
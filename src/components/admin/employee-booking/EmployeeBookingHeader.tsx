import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

interface EmployeeBookingHeaderProps {
  onReset: () => void;
}

export const EmployeeBookingHeader = ({ onReset }: EmployeeBookingHeaderProps) => {
  return (
    <div className="relative">
      <div className="absolute inset-0 bg-gradient-to-r from-red-600/10 to-red-800/10 rounded-2xl blur-xl"></div>
      <div className="relative bg-gray-900/60 backdrop-blur-sm border border-red-900/50 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-red-100 to-red-200 bg-clip-text text-transparent">
                Employee Booking
              </h1>
              <div className="flex items-center gap-4 mt-2">
                <p className="text-gray-300 text-lg">
                  Assist offline customers with ticket purchases
                </p>
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={onReset}
            className="flex items-center gap-2 bg-gradient-to-r from-red-600/20 to-red-800/20 border-red-500/50 hover:bg-gradient-to-r hover:from-red-600/30 hover:to-red-800/30 transition-all duration-300 backdrop-blur-sm"
          >
            <RefreshCw className="h-4 w-4" />
            New Booking
          </Button>
        </div>
      </div>
    </div>
  );
}; 
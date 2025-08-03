import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

interface UserBookingHeaderProps {
  onReset: () => void;
}

export function UserBookingHeader({ onReset }: UserBookingHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-bold text-white">Movie Ticket Booking</h1>
        <p className="text-gray-400 mt-2">
          Select movie, seats, and complete payment easily
        </p>
      </div>
      <Button
        onClick={onReset}
        variant="outline"
        className="text-gray-300 hover:text-white"
      >
        <RefreshCw className="w-4 h-4 mr-2" />
        Reset
      </Button>
    </div>
  );
} 
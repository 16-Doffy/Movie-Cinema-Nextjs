import React from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UserOrphanSeatWarningProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  seatId: string;
  orphanSeat: string;
  alternatives: string[];
}

export const UserOrphanSeatWarning: React.FC<UserOrphanSeatWarningProps> = ({
  isOpen,
  onClose,
  onConfirm,
  seatId,
  orphanSeat,
  alternatives,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in-0 duration-300">
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-blue-900/20 border border-blue-500/30 rounded-2xl shadow-2xl shadow-blue-500/10 max-w-md w-full mx-4 animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="flex items-center gap-3 p-6 border-b border-gray-700/50">
          <div className="p-2 bg-blue-500/20 rounded-lg">
            <AlertTriangle className="h-6 w-6 text-blue-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Seat Selection Rules</h3>
            <p className="text-sm text-gray-400">You can only select seats in the same row.</p>
          </div>
        </div>
        {/* Content */}
        <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl m-4">
          <p className="text-gray-300 leading-relaxed">
            You have selected seats in row <span className="font-bold text-blue-400">{orphanSeat}</span>. 
            Seat <span className="font-bold text-blue-400">{seatId}</span> in a different row cannot be selected in the same order.
          </p>
          {alternatives.length > 0 && (
            <div className="mt-4">
              <div className="font-semibold text-blue-300 mb-2">You can:</div>
              <div className="flex flex-wrap gap-2">
                {alternatives.map((alt, idx) => (
                  <span key={idx} className="px-3 py-1 bg-blue-500/20 text-blue-300 text-sm rounded-full border border-blue-500/30">{alt}</span>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Action Buttons */}
        <div className="flex gap-3 p-6 border-t border-gray-700">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:border-gray-500 hover:text-white"
          >
            Choose Different Seats
          </Button>
          <Button
            onClick={onConfirm}
            className="flex-1 bg-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold"
          >
            Select New Seats
          </Button>
        </div>
      </div>
    </div>
  );
}; 
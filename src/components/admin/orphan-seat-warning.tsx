"use client";
import React from "react";
import { AlertTriangle, Lightbulb, Target, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OrphanSeatWarningProps {
  isOpen: boolean;
  onClose: () => void;
  seatId: string;
  orphanSeat: string;
}

export const OrphanSeatWarning: React.FC<OrphanSeatWarningProps> = ({
  isOpen,
  onClose,
  seatId,
  orphanSeat,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in-0 duration-300">
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-red-900/20 border border-red-500/30 rounded-2xl shadow-2xl shadow-red-500/10 max-w-md w-full mx-4 animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-500/20 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-red-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">
                Seat Selection Warning
              </h3>
              <p className="text-sm text-gray-400">Orphan seat detected</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800/50 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Warning Message */}
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
            <p className="text-gray-300 leading-relaxed">
              Selecting seat{" "}
              <span className="font-bold text-red-400">{seatId}</span> would
              leave an orphan seat{" "}
              <span className="font-bold text-red-400">({orphanSeat})</span>{" "}
              that may be difficult to sell.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 p-6 border-t border-gray-700/50">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1 bg-gray-800/50 border-gray-600 hover:bg-gray-700/50 text-gray-300 hover:text-white"
          >
            Cancel Selection
          </Button>
        </div>
      </div>
    </div>
  );
};

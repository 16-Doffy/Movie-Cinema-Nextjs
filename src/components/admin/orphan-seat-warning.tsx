"use client";
import React from "react";
import { AlertTriangle, Lightbulb, Target, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OrphanSeatWarningProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  seatId: string;
  orphanSeat: string;
  alternatives: string[];
  isNearSoldOut: boolean;
}

export const OrphanSeatWarning: React.FC<OrphanSeatWarningProps> = ({
  isOpen,
  onClose,
  onConfirm,
  seatId,
  orphanSeat,
  alternatives,
  isNearSoldOut,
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

          {/* Alternatives */}
          {alternatives.length > 0 && (
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="h-5 w-5 text-amber-400" />
                <h4 className="font-semibold text-amber-300">
                  Suggested Alternatives
                </h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {alternatives.map((alt, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-amber-500/20 text-amber-300 text-sm rounded-full border border-amber-500/30"
                  >
                    {alt}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Staff Notice */}
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Target className="h-5 w-5 text-red-400" />
              <h4 className="font-semibold text-red-300">Staff Override</h4>
            </div>
            <p className="text-sm text-gray-300">
              {isNearSoldOut
                ? "Venue is near sold out. Override is recommended to maximize revenue."
                : "As staff, you can proceed anyway, but this selection may reduce venue capacity."}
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
          <Button
            onClick={onConfirm}
            className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold"
          >
            Proceed Anyway
          </Button>
        </div>
      </div>
    </div>
  );
};

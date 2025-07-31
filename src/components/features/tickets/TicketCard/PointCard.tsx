import React from "react";
import { PointCardClick } from "./TicketCardInfor.types";
import { ticketCardStyles as style } from "./TicketCardInfor.styles";
import { Ticket, Calendar, DollarSign, Film, Coins } from "lucide-react";

export const PointCard: React.FC<PointCardClick> = ({
  score,
  onClick,
}) => {
  return (
    <div
      className="w-full bg-black/40 backdrop-blur-sm rounded-3xl overflow-hidden shadow-2xl hover:scale-[1.02] transition-transform cursor-pointer"
      onClick={() => onClick?.(score.id.toString())}
    >
      {/* Main Container */}
      <div className="relative p-6">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-radial from-pink-500/20 to-transparent rounded-full -translate-x-48 -translate-y-48"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-radial from-purple-500/20 to-transparent rounded-full translate-x-48 translate-y-48"></div>
        </div>

        {/* Title Section */}
        <div className="relative mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Film className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold text-white truncate">{score.promotion || 'Point Transaction'}</h1>
            </div>
          </div>
        </div>

        {/* Details Section */}
        <div className="relative space-y-3">
          {/* Date */}
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-pink-400" />
            <span className="text-white text-sm">{score.OrderTime}</span>
          </div>

          {/* Points Earned */}
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-green-400" />
            <span className="text-gray-300 text-sm">
              Earned: {score.scoreChange} Points
            </span>
          </div>

          {/* Points Used */}
          
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-red-400" />
              <span className="text-gray-300 text-sm">
                Used: {score.exchangePoints} Points
              </span>
            </div>
        

          {/* Transaction Type Badge */}
          {(parseInt(score.scoreChange) > 0 || parseInt(score.exchangePoints) > 0) && (
            <div
              className={`flex items-center gap-2 rounded-full px-3 py-1
                ${
                  parseInt(score.scoreChange) > 0
                    ? 'bg-green-500/20 border border-green-500/30'
                    : 'bg-red-500/20 border border-red-500/30'
                }`}
            >
              <div
                className={`w-2 h-2 rounded-full animate-pulse
                  ${
                    parseInt(score.scoreChange) > 0
                      ? 'bg-green-400'
                      : 'bg-red-400'
                  }`}
              ></div>
              <span
                className={`font-medium text-xs
                  ${
                    parseInt(score.scoreChange) > 0
                      ? 'text-green-400'
                      : 'text-red-400'
                  }`}
              >
                {parseInt(score.scoreChange) > 0 ? 'Points Earned' : 'Points Used'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
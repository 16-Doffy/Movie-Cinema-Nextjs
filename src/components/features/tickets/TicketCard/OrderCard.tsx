// TicketCard.tsx
import React from "react";
import { TicketCardClick } from "./TicketCardInfor.types";
import { ticketCardStyles as style } from "./TicketCardInfor.styles";
import { Calendar, Clock, Ticket, Coins, Plus, Minus, MapPin, Film } from 'lucide-react';



export const OrderCard: React.FC<TicketCardClick> = ({
  ticket,
  onClick,
}) => {
  // console.log("Ticket passed to OrderCard:", ticket);
  return (
    <div 
      className="w-full bg-black/40 backdrop-blur-sm rounded-3xl overflow-hidden shadow-2xl hover:scale-[1.02] transition-transform cursor-pointer"
      onClick={() => onClick?.(ticket.id.toString())}
    >
      {/* Main Container */}
      <div className="relative p-6">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-radial from-pink-500/20 to-transparent rounded-full -translate-x-48 -translate-y-48"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-radial from-purple-500/20 to-transparent rounded-full translate-x-48 translate-y-48"></div>
        </div>

        {/* Movie Info Section */}
        <div className="relative mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Film className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold text-white truncate">{ticket.movieName}</h1>
            </div>
          </div>
        </div>

        {/* Details Section */}
        <div className="relative space-y-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-pink-400" />
            <span className="text-white text-sm">{ticket.date}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-yellow-400" />
            <span className="text-gray-300 text-sm">{ticket.startTime} - {ticket.endTime}</span>
          </div>

          <div className="flex items-center gap-2">
            <Ticket className="w-4 h-4 text-purple-400" />
            <span className="text-gray-300 text-sm">{ticket.price} VND</span>
          </div>

          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-green-400" />
            <span className="text-gray-300 text-sm">Added: {ticket.score} Points</span>
          </div>

          <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-red-400" />
              <span className="text-gray-300 text-sm">
                Used: {ticket.exchangePoints} points
              </span>
            </div>

          <div
            className={`flex items-center gap-2 border rounded-full px-3 py-1
              ${
                ticket.status === 'success'
                  ? 'bg-green-500/20 border-green-500/30'
                  : 'bg-red-500/20 border-red-500/30'
              }`}
          >
            <div
              className={`w-2 h-2 rounded-full animate-pulse 
                ${ticket.status === 'success' ? 'bg-green-400' : 'bg-red-400'}`}
            ></div>
            <span
              className={`font-medium text-xs 
                ${ticket.status === 'success' ? 'text-green-400' : 'text-red-400'}`}
            >
              {ticket.status}
            </span>
          </div>

        </div>

        {/* Status Badge */}
        {/* <div className="absolute top-6 right-6">
          <div className="flex items-center gap-2 bg-green-500/20 border border-green-500/30 rounded-full px-3 py-1">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-green-400 font-medium text-xs">{ticket.status}</span>
          </div>
        </div> */}
      </div>
    </div>
  );
};

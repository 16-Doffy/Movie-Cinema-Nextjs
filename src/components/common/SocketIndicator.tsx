"use client";

import React from "react";
import { Wifi, WifiOff, Loader2 } from "lucide-react";
import { useSocket } from "@/hooks/features/use-socket";

interface SocketIndicatorProps {
  showText?: boolean;
  className?: string;
}

export const SocketIndicator: React.FC<SocketIndicatorProps> = ({
  showText = false,
  className = "",
}) => {
  const { socketConnected, isInitializing } = useSocket();

  const getStatusColor = () => {
    if (isInitializing) return "text-yellow-600";
    if (socketConnected) return "text-green-600";
    return "text-red-600";
  };

  const getStatusIcon = () => {
    if (isInitializing) {
      return <Loader2 className="w-4 h-4 animate-spin" />;
    }
    if (socketConnected) {
      return <Wifi className="w-4 h-4" />;
    }
    return <WifiOff className="w-4 h-4" />;
  };

  const getStatusText = () => {
    if (isInitializing) return "Đang kết nối...";
    if (socketConnected) return "Đã kết nối";
    return "Mất kết nối";
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`${getStatusColor()}`}>
        {getStatusIcon()}
      </div>
      {showText && (
        <span className={`text-sm ${getStatusColor()}`}>
          {getStatusText()}
        </span>
      )}
    </div>
  );
};

export default SocketIndicator; 
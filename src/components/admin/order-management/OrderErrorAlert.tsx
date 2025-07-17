import React from 'react';
import { XCircle, RefreshCw } from 'lucide-react';

interface OrderErrorAlertProps {
  error: string;
  onRetry: () => void;
}

const OrderErrorAlert: React.FC<OrderErrorAlertProps> = ({ error, onRetry }) => {
  return (
    <div className="relative overflow-hidden rounded-2xl glass-effect-strong border border-red-200 dark:border-red-800 backdrop-blur-xl shadow-2xl p-12 text-center flex flex-col items-center gap-8 max-w-lg mx-auto animate-fade-in-up">
      {/* Animated background elements */}
      <div className="absolute top-10 left-10 w-20 h-20 bg-red-500/10 rounded-full blur-2xl animate-pulse" />
      <div className="absolute bottom-10 right-10 w-16 h-16 bg-red-500/10 rounded-full blur-xl animate-pulse animation-delay-2000" />
      <div className="relative z-10 flex flex-col items-center gap-8">
        <div className="p-8 bg-gradient-to-br from-red-500/10 to-red-400/10 rounded-full glass-effect-strong shadow-2xl group">
          <XCircle className="h-16 w-16 text-red-500 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500" />
        </div>
        <div className="space-y-4 animate-fade-in-up animation-delay-200">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-red-700 via-red-500 to-red-400 bg-clip-text text-transparent">
            Something went wrong
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-md">
            {error || "An unexpected error occurred while loading orders. Please try again."}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up animation-delay-400">
          <button
            onClick={onRetry}
            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-red-500/10 to-red-400/5 text-red-600 font-medium hover:bg-red-500/20 transition-colors glass-effect border border-red-200 dark:border-red-800"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderErrorAlert; 
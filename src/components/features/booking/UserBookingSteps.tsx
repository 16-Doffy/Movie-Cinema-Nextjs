import React from "react";
import { CheckCircle, Circle, Film, Armchair, Utensils, Gift, CreditCard } from "lucide-react";
import { USER_BOOKING_STEPS } from "@/constants/user-booking";

interface UserBookingStepsProps {
  currentStep: string;
}

export function UserBookingSteps({ currentStep }: UserBookingStepsProps) {
  const getStepIndex = (step: string) => {
    return USER_BOOKING_STEPS.indexOf(step as any);
  };

  const currentStepIndex = getStepIndex(currentStep);

  // Add entrance animation class
  const [isVisible, setIsVisible] = React.useState(false);
  
  React.useEffect(() => {
    setIsVisible(true);
  }, []);

  const getStepIcon = (step: string, isCompleted: boolean, isCurrent: boolean) => {
    if (isCompleted) {
      return <CheckCircle className="w-4 h-4 sm:w-6 sm:h-6" />;
    }

    switch (step) {
      case "movie":
        return <Film className="w-4 h-4 sm:w-6 sm:h-6" />;
      case "seats":
        return <Armchair className="w-4 h-4 sm:w-6 sm:h-6" />;
      case "products":
        return <Utensils className="w-4 h-4 sm:w-6 sm:h-6" />;
      case "promotion":
        return <Gift className="w-4 h-4 sm:w-6 sm:h-6" />;
      case "payment":
        return <CreditCard className="w-4 h-4 sm:w-6 sm:h-6" />;
      default:
        return <Circle className="w-4 h-4 sm:w-6 sm:h-6" />;
    }
  };

  const getStepLabel = (step: string) => {
    switch (step) {
      case "movie":
        return "Select Movie";
      case "seats":
        return "Choose Seats";
      case "products":
        return "Food & Drinks";
      case "promotion":
        return "Promotions";
      case "payment":
        return "Payment";
      default:
        return step;
    }
  };

  return (
    <div className="flex items-center justify-center overflow-x-auto pb-2 scrollbar-none mt-4 sm:mt-6 px-2">
      {USER_BOOKING_STEPS.map((step, index) => {
        const isCompleted = index < currentStepIndex;
        const isCurrent = index === currentStepIndex;
        const animationDelay = index * 100; // Stagger animation delays

        return (
          <div key={step} className="flex items-center flex-shrink-0 group" style={{ animationDelay: `${animationDelay}ms` }}>
            {/* Step Circle with Icon */}
            <div
              className={`w-8 h-8 sm:w-12 sm:h-12 rounded-lg border-2 flex items-center justify-center transition-all duration-500 ease-in-out transform relative group ${
                isCompleted
                  ? "bg-green-500 text-white border-green-500 scale-110 shadow-lg shadow-green-500/30"
                  : isCurrent
                  ? "bg-red-500 text-white border-red-500 scale-110 shadow-lg shadow-red-500/30 animate-step-pulse"
                  : "bg-muted text-muted-foreground border-muted-foreground hover:bg-muted/80 hover:scale-105 hover:border-muted-foreground/60"
              }`}
              title={getStepLabel(step)}
            >
              <div className={`transition-all duration-300 ${isCurrent ? "animate-icon-bounce" : ""}`}>
                {getStepIcon(step, isCompleted, isCurrent)}
              </div>
              
              {/* Mobile tooltip */}
              <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10 sm:hidden">
                {getStepLabel(step)}
              </div>
            </div>

            {/* Step Label - Hidden on mobile, visible on desktop */}
            <div className="ml-2 sm:ml-3 mr-2 sm:mr-6 hidden sm:block">
              <div
                className={`text-xs sm:text-sm font-medium transition-all duration-300 ${
                  isCompleted 
                    ? "text-green-500 font-semibold" 
                    : isCurrent 
                    ? "text-red-500 font-semibold" 
                    : "text-gray-400"
                }`}
              >
                {getStepLabel(step)}
              </div>
            </div>

            {/* Progress Line */}
            {index < USER_BOOKING_STEPS.length - 1 && (
              <div className="relative mx-2 sm:mx-4">
                <div
                  className={`w-6 sm:w-16 h-1 rounded-full transition-all duration-700 ease-in-out ${
                    isCompleted 
                      ? "bg-green-500 shadow-sm shadow-green-500/30" 
                      : "bg-red-500 shadow-sm shadow-red-500/30"
                  }`}
                />
                {/* Animated progress fill */}
                {isCompleted && (
                  <div className="absolute top-0 left-0 h-1 bg-green-500 rounded-full animate-progress-fill" style={{ width: '100%' }} />
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
} 
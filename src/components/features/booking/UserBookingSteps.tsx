import { CheckCircle, Circle } from "lucide-react";
import { USER_BOOKING_STEPS } from "@/constants/user-booking";

interface UserBookingStepsProps {
  currentStep: string;
}

export function UserBookingSteps({ currentStep }: UserBookingStepsProps) {
  const getStepIndex = (step: string) => {
    return USER_BOOKING_STEPS.indexOf(step as any);
  };

  const currentStepIndex = getStepIndex(currentStep);

  return (
    <div className="flex items-center justify-center space-x-4">
      {USER_BOOKING_STEPS.map((step, index) => {
        const isCompleted = index < currentStepIndex;
        const isCurrent = index === currentStepIndex;

        return (
          <div key={step} className="flex items-center">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                isCompleted
                  ? "bg-green-500 text-white"
                  : isCurrent
                  ? "bg-blue-500 text-white"
                  : "bg-gray-600 text-gray-400"
              }`}
            >
              {isCompleted ? (
                <CheckCircle className="w-6 h-6" />
              ) : (
                <Circle className="w-6 h-6" />
              )}
            </div>
            <div className="ml-3 mr-6 hidden md:block">
              <div
                className={`text-sm font-medium ${
                  isCompleted || isCurrent ? "text-white" : "text-gray-400"
                }`}
              >
                {step === "movie" && "Chọn Phim"}
                {step === "seats" && "Chọn Ghế"}
                {step === "products" && "Thức Ăn"}
                {step === "payment" && "Thanh Toán"}
              </div>
            </div>
            {index < USER_BOOKING_STEPS.length - 1 && (
              <div
                className={`w-16 h-1 rounded-full transition-all duration-300 ${
                  isCompleted ? "bg-green-500" : "bg-gray-600"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
} 
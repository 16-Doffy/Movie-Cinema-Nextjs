import { CheckCircle, Circle } from "lucide-react";
import { USER_BOOKING_STEPS } from "@/constants/user-booking";

interface UserBookingStepsProps {
  currentStep: string;
}

export const UserBookingSteps = ({ currentStep }: UserBookingStepsProps) => {
  const currentStepIndex = USER_BOOKING_STEPS.indexOf(currentStep as any);

  return (
    <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
      <div className="flex items-center justify-between">
        {USER_BOOKING_STEPS.map((step, index) => {
          const isCompleted = index < currentStepIndex;
          const isCurrent = index === currentStepIndex;

          return (
            <div key={step} className="flex items-center">
              <div
                className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-300 ${
                  isCompleted
                    ? "bg-green-500 border-green-500 text-white"
                    : isCurrent
                    ? "bg-blue-500 border-blue-500 text-white"
                    : "bg-gray-700 border-gray-600 text-gray-400"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle className="h-6 w-6" />
                ) : (
                  <span className="text-sm font-semibold">{index + 1}</span>
                )}
              </div>
              <div className="ml-4">
                <div
                  className={`text-sm font-medium transition-colors duration-300 ${
                    isCompleted || isCurrent
                      ? "text-white"
                      : "text-gray-400"
                  }`}
                >
                  {step === "movie" && "Chọn phim"}
                  {step === "seats" && "Chọn ghế"}
                  {step === "products" && "Sản phẩm"}
                  {step === "payment" && "Thanh toán"}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {step === "movie" && "Chọn bộ phim bạn muốn xem"}
                  {step === "seats" && "Chọn vị trí ngồi mong muốn"}
                  {step === "products" && "Chọn đồ ăn và thức uống"}
                  {step === "payment" && "Hoàn tất thanh toán"}
                </div>
              </div>
              {index < USER_BOOKING_STEPS.length - 1 && (
                <div
                  className={`ml-8 w-16 h-0.5 transition-all duration-300 ${
                    isCompleted ? "bg-green-500" : "bg-gray-600"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}; 
import { CheckCircle } from "lucide-react";
import { EMPLOYEE_BOOKING_STEPS } from "@/constants/employee-booking";

type EmployeeBookingStep = typeof EMPLOYEE_BOOKING_STEPS[number];

interface EmployeeBookingStepsProps {
  currentStep: EmployeeBookingStep;
}

export const EmployeeBookingSteps = ({ currentStep }: EmployeeBookingStepsProps) => {
  return (
    <div className="flex items-center justify-center space-x-2 md:space-x-4">
      {EMPLOYEE_BOOKING_STEPS.map((stepName, index) => (
        <div key={stepName} className="flex items-center">
          <div className="relative">
            <div
              className={`flex items-center justify-center w-12 h-12 rounded-full transition-all duration-500 transform ${
                currentStep === stepName
                  ? "bg-gradient-to-br from-red-600 to-red-800 text-white scale-110 shadow-lg shadow-red-600/30"
                  : index < EMPLOYEE_BOOKING_STEPS.indexOf(currentStep)
                  ? "bg-gradient-to-br from-amber-500 to-amber-600 text-black shadow-lg shadow-amber-500/30"
                  : "bg-gray-800/80 text-gray-400 backdrop-blur-sm"
              }`}
            >
              {index < EMPLOYEE_BOOKING_STEPS.indexOf(currentStep) ? (
                <CheckCircle className="h-5 w-5" />
              ) : (
                <span className="font-bold">{index + 1}</span>
              )}
            </div>
            {currentStep === stepName && (
              <div className="absolute inset-0 bg-red-600 rounded-full animate-ping opacity-20"></div>
            )}
          </div>
          <div className="ml-3 mr-6 hidden md:block">
            <p
              className={`text-sm font-medium capitalize ${
                currentStep === stepName
                  ? "text-red-300"
                  : index < EMPLOYEE_BOOKING_STEPS.indexOf(currentStep)
                  ? "text-amber-300"
                  : "text-gray-400"
              }`}
            >
              {stepName}
            </p>
          </div>
          {index < EMPLOYEE_BOOKING_STEPS.length - 1 && (
            <div
              className={`w-8 md:w-16 h-1 mx-2 rounded-full transition-all duration-500 ${
                index < EMPLOYEE_BOOKING_STEPS.indexOf(currentStep)
                  ? "bg-gradient-to-r from-amber-500 to-amber-400 shadow-sm shadow-amber-500/30"
                  : "bg-gray-800/80"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}; 
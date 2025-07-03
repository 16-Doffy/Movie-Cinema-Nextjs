import { useState } from "react";
import { USER_BOOKING_STEPS } from "@/constants/user-booking";

type UserBookingStep = (typeof USER_BOOKING_STEPS)[number];

export function useUserBookingFlow() {
  const [step, setStep] = useState<UserBookingStep>(USER_BOOKING_STEPS[0]);
  const [orphanWarning, setOrphanWarning] = useState<{
    isOpen: boolean;
    seatId: string;
    orphanSeat: string;
    alternatives: string[];
    isNearSoldOut: boolean;
    onConfirm: () => void;
  } | null>(null);

  const goToStep = (targetStep: UserBookingStep) => {
    setStep(targetStep);
  };

  const nextStep = () => {
    console.log("[useUserBookingFlow] nextStep được gọi, step hiện tại:", step);
    const currentIndex = USER_BOOKING_STEPS.indexOf(step);
    console.log("[useUserBookingFlow] currentIndex:", currentIndex);
    if (currentIndex < USER_BOOKING_STEPS.length - 1) {
      const nextStepName = USER_BOOKING_STEPS[currentIndex + 1];
      console.log("[useUserBookingFlow] Chuyển sang step:", nextStepName);
      setStep(nextStepName);
    } else {
      console.log("[useUserBookingFlow] Đã ở step cuối cùng");
    }
  };

  const previousStep = () => {
    const currentIndex = USER_BOOKING_STEPS.indexOf(step);
    if (currentIndex > 0) {
      setStep(USER_BOOKING_STEPS[currentIndex - 1]);
    }
  };

  const goBack = (targetStep: UserBookingStep) => {
    const currentIndex = USER_BOOKING_STEPS.indexOf(step);
    const targetIndex = USER_BOOKING_STEPS.indexOf(targetStep);

    if (targetIndex >= 0 && targetIndex < currentIndex) {
      setStep(targetStep);
    }
  };

  const isFirstStep = () => step === USER_BOOKING_STEPS[0];
  const isLastStep = () => step === USER_BOOKING_STEPS[USER_BOOKING_STEPS.length - 1];
  
  const getStepIndex = () => USER_BOOKING_STEPS.indexOf(step);
  const getStepProgress = () => ((getStepIndex() + 1) / USER_BOOKING_STEPS.length) * 100;

  const resetFlow = () => {
    setStep(USER_BOOKING_STEPS[0]);
    setOrphanWarning(null);
  };

  const showOrphanWarning = (warning: {
    seatId: string;
    orphanSeat: string;
    alternatives: string[];
    isNearSoldOut: boolean;
    onConfirm: () => void;
  }) => {
    setOrphanWarning({
      isOpen: true,
      ...warning,
    });
  };

  const closeOrphanWarning = () => {
    setOrphanWarning(null);
  };

  const canProceedToNext = (currentStep: UserBookingStep, data: any): boolean => {
    switch (currentStep) {
      case "movie":
        return !!(data.selectedMovie && data.selectedSchedule);
      case "seats":
        return data.selectedSeats?.length > 0;
      case "products":
        return true; // Products are optional
      case "payment":
        return data.cart?.length > 0;
      default:
        return false;
    }
  };

  return {
    step,
    setStep,
    orphanWarning,
    goToStep,
    nextStep,
    previousStep,
    goBack,
    isFirstStep,
    isLastStep,
    getStepIndex,
    getStepProgress,
    resetFlow,
    showOrphanWarning,
    closeOrphanWarning,
    canProceedToNext,
  };
} 
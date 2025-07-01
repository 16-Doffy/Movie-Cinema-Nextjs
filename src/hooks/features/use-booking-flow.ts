import { useState } from "react";
import { EMPLOYEE_BOOKING_STEPS } from "@/constants/employee-booking";

type EmployeeBookingStep = (typeof EMPLOYEE_BOOKING_STEPS)[number];

export function useBookingFlow() {
  const [step, setStep] = useState<EmployeeBookingStep>(EMPLOYEE_BOOKING_STEPS[0]);
  const [orphanWarning, setOrphanWarning] = useState<{
    isOpen: boolean;
    seatId: string;
    orphanSeat: string;
    alternatives: string[];
    isNearSoldOut: boolean;
    onConfirm: () => void;
  } | null>(null);

  const goToStep = (targetStep: EmployeeBookingStep) => {
    setStep(targetStep);
  };

  const nextStep = () => {
    const currentIndex = EMPLOYEE_BOOKING_STEPS.indexOf(step);
    if (currentIndex < EMPLOYEE_BOOKING_STEPS.length - 1) {
      setStep(EMPLOYEE_BOOKING_STEPS[currentIndex + 1]);
    }
  };

  const previousStep = () => {
    const currentIndex = EMPLOYEE_BOOKING_STEPS.indexOf(step);
    if (currentIndex > 0) {
      setStep(EMPLOYEE_BOOKING_STEPS[currentIndex - 1]);
    }
  };

  const goBack = (targetStep: EmployeeBookingStep) => {
    const currentIndex = EMPLOYEE_BOOKING_STEPS.indexOf(step);
    const targetIndex = EMPLOYEE_BOOKING_STEPS.indexOf(targetStep);

    if (targetIndex >= 0 && targetIndex < currentIndex) {
      setStep(targetStep);
    }
  };

  const isFirstStep = () => step === EMPLOYEE_BOOKING_STEPS[0];
  const isLastStep = () => step === EMPLOYEE_BOOKING_STEPS[EMPLOYEE_BOOKING_STEPS.length - 1];
  
  const getStepIndex = () => EMPLOYEE_BOOKING_STEPS.indexOf(step);
  const getStepProgress = () => ((getStepIndex() + 1) / EMPLOYEE_BOOKING_STEPS.length) * 100;

  const resetFlow = () => {
    setStep(EMPLOYEE_BOOKING_STEPS[0]);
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

  const canProceedToNext = (currentStep: EmployeeBookingStep, data: any): boolean => {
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
import { useState, useEffect } from 'react';

interface BookingState {
  selectedMovie: any;
  selectedSchedule: any;
  selectedSeats: any[];
  selectedFood: any[];
  currentStep: number;
}

export const useSimpleBooking = () => {
  const [state, setState] = useState<BookingState>({
    selectedMovie: null,
    selectedSchedule: null,
    selectedSeats: [],
    selectedFood: [],
    currentStep: 0
  });

  // Load state from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem('userBookingState');
    if (savedState) {
      try {
        const parsedState = JSON.parse(savedState);
        setState(parsedState);
      } catch (error) {
        console.error('Failed to parse saved booking state:', error);
      }
    }
  }, []);

  // Save state to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('userBookingState', JSON.stringify(state));
  }, [state]);

  const updateState = (updates: Partial<BookingState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  const resetBooking = () => {
    setState({
      selectedMovie: null,
      selectedSchedule: null,
      selectedSeats: [],
      selectedFood: [],
      currentStep: 0
    });
    localStorage.removeItem('userBookingState');
  };

  return {
    ...state,
    updateState,
    resetBooking,
    setSelectedMovie: (movie: any) => updateState({ selectedMovie: movie }),
    setSelectedSchedule: (schedule: any) => updateState({ selectedSchedule: schedule }),
    setSelectedSeats: (seats: any[]) => updateState({ selectedSeats: seats }),
    setSelectedFood: (food: any[]) => updateState({ selectedFood: food }),
    setCurrentStep: (step: number) => updateState({ currentStep: step }),
  };
}; 
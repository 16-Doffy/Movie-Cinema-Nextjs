// Move all static types, interfaces, and constants from employee booking page here
// export them for use in the hook and page

import {
  EmployeeBookingMovie,
  EmployeeBookingSchedule,
  EmployeeBookingSeatType,
  EmployeeBookingSeat,
  EmployeeBookingProduct,
  EmployeeBookingSelectedSeat,
  EmployeeBookingCartItem,
} from "@/types";

export type {
  EmployeeBookingMovie,
  EmployeeBookingSchedule,
  EmployeeBookingSeatType,
  EmployeeBookingSeat,
  EmployeeBookingProduct,
  EmployeeBookingSelectedSeat,
  EmployeeBookingCartItem,
};

export const EMPLOYEE_BOOKING_STEPS = [
  "movie",
  "seats",
  "products",
  "payment",
] as const;

export const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";

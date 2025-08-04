import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(date: Date | string | number): string {
  try {
    const validDate = new Date(date);
    if (isNaN(validDate.getTime())) {
      return "Invalid Date";
    }
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(validDate);
  } catch (error) {
    console.warn("formatDate error:", error, "input:", date);
    return "Invalid Date";
  }
}

export function formatVND(amount: number): string {
  return amount.toLocaleString("en-US") + " VND";
}

export function formatTime(date: Date | string | number): string {
  try {
    const validDate = new Date(date);
    if (isNaN(validDate.getTime())) {
      return "Invalid Time";
    }
    return new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(validDate);
  } catch (error) {
    console.warn("formatTime error:", error, "input:", date);
    return "Invalid Time";
  }
}

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substr(0, maxLength) + "...";
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function formatDateForInput(date: Date | string | number): string {
  try {
    const validDate = new Date(date);
    if (isNaN(validDate.getTime())) {
      return "";
    }
    return validDate.toISOString().split("T")[0];
  } catch (error) {
    console.warn("formatDateForInput error:", error, "input:", date);
    return "";
  }
}

// Safe date conversion utility
export function toDate(
  value: Date | string | number | null | undefined
): Date | null {
  if (!value) return null;

  try {
    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date;
  } catch {
    return null;
  }
}

// Check if a date is valid
export function isValidDate(date: any): boolean {
  return date instanceof Date && !isNaN(date.getTime());
}

// English date/time formatting functions
export const formatEnglishDate = (dateTime: string) => {
  try {
    if (!dateTime) return "--/--/----";
    const date = new Date(dateTime);
    if (isNaN(date.getTime())) return "--/--/----";
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  } catch (error) {
    console.error("Error formatting date:", error);
    return "--/--/----";
  }
};

export const formatEnglishTime = (dateTime: string) => {
  try {
    if (!dateTime) return "--:--";
    const date = new Date(dateTime);
    if (isNaN(date.getTime())) return "--:--";
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  } catch (error) {
    console.error("Error formatting time:", error);
    return "--:--";
  }
};

// Vietnamese date/time formatting functions
export const formatVietnameseDate = (dateTime: string) => {
  try {
    if (!dateTime) return "--/--/----";
    const date = new Date(dateTime);
    if (isNaN(date.getTime())) return "--/--/----";
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  } catch (error) {
    console.error("Error formatting date:", error);
    return "--/--/----";
  }
};

export const formatVietnameseTime = (dateTime: string) => {
  try {
    if (!dateTime) return "--:--";
    const date = new Date(dateTime);
    if (isNaN(date.getTime())) return "--:--";
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  } catch (error) {
    console.error("Error formatting time:", error);
    return "--:--";
  }
};

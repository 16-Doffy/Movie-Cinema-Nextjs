import { Promotion } from "../types/index";

export interface ValidationErrors {
  title?: string;
  detail?: string;
  code?: string;
  discount?: string;
  start_time?: string;
  end_time?: string;
  exchange?: string;
  general?: string;
}

export const validatePromotion = (formData: Promotion): ValidationErrors => {
  const errors: ValidationErrors = {};

  // Title validation
  if (!formData.title || formData.title.trim().length === 0) {
    errors.title = "Title is required";
  } else if (formData.title.trim().length < 3) {
    errors.title = "Title must be at least 3 characters long";
  } else if (formData.title.trim().length > 100) {
    errors.title = "Title must be less than 100 characters";
  }

  // Detail validation (optional but with length limit)
  if (formData.detail && formData.detail.length > 500) {
    errors.detail = "Description must be less than 500 characters";
  }

  // Code validation (now required)
  if (!formData.code || formData.code.trim().length === 0) {
    errors.code = "Promotion code is required";
  } else {
    const codeRegex = /^[A-Z0-9]{3,20}$/;
    if (!codeRegex.test(formData.code)) {
      errors.code =
        "Code must be 3-20 characters long and contain only uppercase letters and numbers";
    }
  }

  // Discount validation
  const discountNum = Number(formData.discount);
  if (isNaN(discountNum)) {
    errors.discount = "Discount must be a valid number";
  } else if (discountNum < 0) {
    errors.discount = "Discount cannot be negative";
  } else if (discountNum > 100) {
    errors.discount = "Discount cannot exceed 100%";
  } else if (discountNum === 0) {
    errors.discount = "Discount must be greater than 0";
  }

  // Exchange points validation (now required)
  if (
    formData.exchange === undefined ||
    formData.exchange === null ||
    (typeof formData.exchange === "string" && formData.exchange === "")
  ) {
    errors.exchange = "Exchange points are required";
  } else if (isNaN(Number(formData.exchange))) {
    errors.exchange = "Exchange points must be a number";
  } else if (Number(formData.exchange) < 0) {
    errors.exchange = "Exchange points cannot be negative";
  } else if (Number(formData.exchange) > 10000) {
    errors.exchange = "Exchange points cannot exceed 10,000";
  }

  // Date validation
  const startDate = new Date(formData.start_time);
  const endDate = new Date(formData.end_time);
  const now = new Date();

  if (isNaN(startDate.getTime())) {
    errors.start_time = "Start date is invalid";
  }

  if (isNaN(endDate.getTime())) {
    errors.end_time = "End date is invalid";
  }

  if (startDate.getTime() && endDate.getTime()) {
    if (startDate >= endDate) {
      errors.end_time = "End date must be after start date";
    }

    // Optional: Warn if start date is in the past (for new promotions)
    if (startDate < now && !formData.id) {
      errors.start_time =
        "Start date should be in the future for new promotions";
    }

    // Check minimum duration (e.g., at least 1 hour)
    const duration = endDate.getTime() - startDate.getTime();
    const oneHour = 60 * 60 * 1000;
    if (duration < oneHour) {
      errors.general = "Promotion must run for at least 1 hour";
    }

    // Check maximum duration (e.g., no more than 1 year)
    const oneYear = 365 * 24 * 60 * 60 * 1000;
    if (duration > oneYear) {
      errors.general = "Promotion cannot run for more than 1 year";
    }
  }

  return errors;
};

export const hasValidationErrors = (errors: ValidationErrors): boolean => {
  return Object.keys(errors).length > 0;
};

// Helper function to get first error message
export const getFirstError = (errors: ValidationErrors): string | null => {
  const errorKeys = Object.keys(errors);
  if (errorKeys.length === 0) return null;
  return errors[errorKeys[0] as keyof ValidationErrors] || null;
};

// Helper function to format error messages for display
export const formatErrorMessage = (
  fieldName: string,
  error: string
): string => {
  return `${fieldName}: ${error}`;
};

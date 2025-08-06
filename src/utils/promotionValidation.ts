import { Promotion } from "../api/types";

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

const validateTitle = (title?: string): string | undefined => {
  if (!title || title.trim().length === 0) {
    return "Title is required";
  }
  if (title.trim().length < 3) {
    return "Title must be at least 3 characters long";
  }
  if (title.trim().length > 100) {
    return "Title must be less than 100 characters";
  }
  return undefined;
};

const validateDetail = (detail?: string): string | undefined => {
  if (detail && detail.length > 500) {
    return "Description must be less than 500 characters";
  }
  return undefined;
};

const validateCode = (code?: string): string | undefined => {
  if (!code || code.trim().length === 0) {
    return "Promotion code is required";
  }
  const codeRegex = /^[A-Z0-9]{3,20}$/;
  if (!codeRegex.test(code)) {
    return "Code must be 3-20 characters long and contain only uppercase letters and numbers";
  }
  return undefined;
};

const validateDiscount = (
  discount: any,
  promotionTypeId?: number
): string | undefined => {
  const discountNum = Number(discount);
  if (isNaN(discountNum)) {
    return "Discount must be a valid number";
  }
  if (discountNum < 0) {
    return "Discount cannot be negative";
  }
  if (discountNum === 0) {
    return "Discount must be greater than 0";
  }

  // Type-specific validation
  const isPercentage = promotionTypeId === 1;
  const isAmount = promotionTypeId === 2;

  if (isPercentage) {
    if (discountNum > 100) {
      return "Percentage discount cannot exceed 100%";
    }
  } else if (isAmount) {
    // For amount discounts, we might want to set a reasonable upper limit
    // Adjust this value based on your business requirements
    if (discountNum > 200000) {
      return "Amount discount cannot exceed 200,000 VND";
    }
    // You might also want to check for whole numbers for VND
    if (discountNum % 1 !== 0) {
      return "Amount discount must be a whole number (no decimals)";
    }
  } else {
    // Fallback for unknown promotion types
    return "Invalid promotion type";
  }

  return undefined;
};

const validateExchange = (exchange: any): string | undefined => {
  if (
    exchange === undefined ||
    exchange === null ||
    (typeof exchange === "string" && exchange === "")
  ) {
    return "Exchange points are required";
  }
  if (isNaN(Number(exchange))) {
    return "Exchange points must be a number";
  }
  if (Number(exchange) < 0) {
    return "Exchange points cannot be negative";
  }
  if (Number(exchange) > 10000) {
    return "Exchange points cannot exceed 10,000";
  }
  return undefined;
};

const validateDates = (
  start_time: any,
  end_time: any,
  id?: any
): { start_time?: string; end_time?: string; general?: string } => {
  const errors: { start_time?: string; end_time?: string; general?: string } =
    {};
  const startDate = new Date(start_time);
  const endDate = new Date(end_time);
  const now = new Date();

  if (isNaN(startDate.getTime())) {
    errors.start_time = "Start date is invalid";
  }

  if (isNaN(endDate.getTime())) {
    errors.end_time = "End date is invalid";
  }

  if (!errors.start_time && !errors.end_time) {
    if (startDate >= endDate) {
      errors.end_time = "End date must be after start date";
    }

    if (startDate < now && !id) {
      errors.start_time =
        "Start date should be in the future for new promotions";
    }

    const duration = endDate.getTime() - startDate.getTime();
    const oneHour = 60 * 60 * 1000;
    if (duration < oneHour) {
      errors.general = "Promotion must run for at least 1 hour";
    }

    const oneYear = 365 * 24 * 60 * 60 * 1000;
    if (duration > oneYear) {
      errors.general = "Promotion cannot run for more than 1 year";
    }
  }

  return errors;
};

export const validatePromotion = (formData: Promotion): ValidationErrors => {
  const errors: ValidationErrors = {};

  const titleError = validateTitle(formData.title);
  if (titleError) errors.title = titleError;

  const detailError = validateDetail(formData.detail);
  if (detailError) errors.detail = detailError;

  const codeError = validateCode(formData.code);
  if (codeError) errors.code = codeError;

  // Pass the promotion_type_id to discount validation
  const discountError = validateDiscount(
    formData.discount,
    formData.promotion_type_id
  );
  if (discountError) errors.discount = discountError;

  const exchangeError = validateExchange(formData.exchange);
  if (exchangeError) errors.exchange = exchangeError;

  const dateErrors = validateDates(
    formData.start_time,
    formData.end_time,
    formData.id
  );
  if (dateErrors.start_time) errors.start_time = dateErrors.start_time;
  if (dateErrors.end_time) errors.end_time = dateErrors.end_time;
  if (dateErrors.general) errors.general = dateErrors.general;

  return errors;
};

export const hasValidationErrors = (errors: ValidationErrors): boolean => {
  return Object.keys(errors).length > 0;
};

// Helper function to get first error message
export const getFirstError = (errors: ValidationErrors): string | null => {
  const errorKeys = Object.keys(errors);
  if (errorKeys.length === 0) return null;
  return errors[errorKeys[0] as keyof ValidationErrors] ?? null;
};

// Helper function to format error messages for display
export const formatErrorMessage = (
  fieldName: string,
  error: string
): string => {
  return `${fieldName}: ${error}`;
};

// Helper function to get discount validation rules based on promotion type
export const getDiscountValidationRules = (promotionTypeId?: number) => {
  const isPercentage = promotionTypeId === 1;

  return {
    min: 0,
    max: isPercentage ? 100 : 200000, // 200k VND max for amount
    step: 1, // Both percentage and VND use whole numbers
    placeholder: isPercentage ? "e.g., 20" : "e.g., 50000",
    suffix: isPercentage ? "%" : "VND",
    label: isPercentage ? "Percentage Discount" : "Amount Discount",
  };
};

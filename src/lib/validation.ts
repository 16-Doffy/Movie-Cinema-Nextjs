export type ValidationRule<T = any> = {
  required?: boolean;
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  email?: boolean;
  url?: boolean;
  custom?: (value: T) => boolean;
  message?: string;
};

export type ValidationSchema<T extends Record<string, any>> = {
  [K in keyof T]?: ValidationRule<T[K]>;
};

export type ValidationErrors<T extends Record<string, any>> = {
  [K in keyof T]?: string;
};

export class ValidationError extends Error {
  constructor(message: string, public field?: string) {
    super(message);
    this.name = "ValidationError";
  }
}

// Built-in validation functions
export const validators = {
  required: (value: any): boolean => {
    if (typeof value === "string") return value.trim().length > 0;
    if (typeof value === "number") return !isNaN(value);
    if (Array.isArray(value)) return value.length > 0;
    return value != null;
  },

  email: (value: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  },

  url: (value: string): boolean => {
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  },

  minLength: (value: string, min: number): boolean => {
    return value.length >= min;
  },

  maxLength: (value: string, max: number): boolean => {
    return value.length <= max;
  },

  min: (value: number, min: number): boolean => {
    return value >= min;
  },

  max: (value: number, max: number): boolean => {
    return value <= max;
  },

  pattern: (value: string, pattern: RegExp): boolean => {
    return pattern.test(value);
  },

  dateRange: (
    fromDate: Date | string | number,
    toDate: Date | string | number
  ): boolean => {
    try {
      const from = new Date(fromDate);
      const to = new Date(toDate);

      if (isNaN(from.getTime()) || isNaN(to.getTime())) {
        return false;
      }

      return from < to;
    } catch {
      return false;
    }
  },
};

// Main validation function
export function validate<T extends Record<string, any>>(
  data: T,
  schema: ValidationSchema<T>
): ValidationErrors<T> {
  const errors: ValidationErrors<T> = {};

  for (const [field, rules] of Object.entries(schema)) {
    const value = data[field];
    const fieldRules = rules as ValidationRule;

    // Required validation
    if (fieldRules.required && !validators.required(value)) {
      errors[field as keyof T] = fieldRules.message || `${field} is required`;
      continue; // Skip other validations if required fails
    }

    // Skip further validation if field is empty and not required
    if (!validators.required(value) && !fieldRules.required) {
      continue;
    }

    // String validations
    if (typeof value === "string") {
      if (
        fieldRules.minLength &&
        !validators.minLength(value, fieldRules.minLength)
      ) {
        errors[field as keyof T] =
          fieldRules.message ||
          `${field} must be at least ${fieldRules.minLength} characters`;
        continue;
      }

      if (
        fieldRules.maxLength &&
        !validators.maxLength(value, fieldRules.maxLength)
      ) {
        errors[field as keyof T] =
          fieldRules.message ||
          `${field} must be no more than ${fieldRules.maxLength} characters`;
        continue;
      }

      if (fieldRules.email && !validators.email(value)) {
        errors[field as keyof T] =
          fieldRules.message || `${field} must be a valid email address`;
        continue;
      }

      if (fieldRules.url && !validators.url(value)) {
        errors[field as keyof T] =
          fieldRules.message || `${field} must be a valid URL`;
        continue;
      }

      if (
        fieldRules.pattern &&
        !validators.pattern(value, fieldRules.pattern)
      ) {
        errors[field as keyof T] =
          fieldRules.message || `${field} format is invalid`;
        continue;
      }
    }

    // Number validations
    if (typeof value === "number") {
      if (
        fieldRules.min !== undefined &&
        !validators.min(value, fieldRules.min)
      ) {
        errors[field as keyof T] =
          fieldRules.message || `${field} must be at least ${fieldRules.min}`;
        continue;
      }

      if (
        fieldRules.max !== undefined &&
        !validators.max(value, fieldRules.max)
      ) {
        errors[field as keyof T] =
          fieldRules.message ||
          `${field} must be no more than ${fieldRules.max}`;
        continue;
      }
    }

    // Custom validation
    if (fieldRules.custom && !fieldRules.custom(value)) {
      errors[field as keyof T] = fieldRules.message || `${field} is invalid`;
      continue;
    }
  }

  return errors;
}

// Utility function to check if validation passed
export function isValidationSuccess<T extends Record<string, any>>(
  errors: ValidationErrors<T>
): boolean {
  return Object.keys(errors).length === 0;
}

// Common validation schemas
export const commonValidations = {
  email: {
    required: true,
    email: true,
    message: "Please enter a valid email address",
  } as ValidationRule<string>,

  password: {
    required: true,
    minLength: 6,
    message: "Password must be at least 6 characters long",
  } as ValidationRule<string>,

  url: {
    url: true,
    message: "Please enter a valid URL",
  } as ValidationRule<string>,

  requiredString: {
    required: true,
    message: "This field is required",
  } as ValidationRule<string>,

  positiveNumber: {
    required: true,
    min: 1,
    message: "Must be a positive number",
  } as ValidationRule<number>,

  phoneNumber: {
    pattern: /^[\+]?[1-9][\d]{0,15}$/,
    message: "Please enter a valid phone number",
  } as ValidationRule<string>,
};

// Movie-specific validation schema
export const movieValidationSchema = {
  // Required fields only
  name: {
    required: true,
    minLength: 1,
    maxLength: 255,
    message: "Movie name is required and must be less than 255 characters",
  },
  duration: {
    required: true,
    min: 1,
    max: 1000,
    message: "Duration must be between 1 and 1000 minutes",
  },
  from_date: {
    required: true,
    message: "Start date is required",
  },
  to_date: {
    required: true,
    message: "End date is required",
  },
  // Optional fields - only validate if provided
  content: {
    maxLength: 2000,
    message: "Movie description must be less than 2000 characters",
  },
  director: {
    maxLength: 100,
    message: "Director name must be less than 100 characters",
  },
  production_company: {
    maxLength: 200,
    message: "Production company must be less than 200 characters",
  },
  thumbnail: {
    url: true,
    message: "Thumbnail must be a valid URL",
  },
  banner: {
    url: true,
    message: "Banner must be a valid URL",
  },
  trailer: {
    url: true,
    message: "Trailer must be a valid URL",
  },
  nation: {
    maxLength: 100,
    message: "Nation must be less than 100 characters",
  },
  limited_age: {
    pattern: /^[A-Za-z0-9+\-]{1,5}$/,
    message:
      "Age limit must be 1-5 characters, letters, numbers, +, - only (no decimals)",
  },
} as const;

// Date range validation helper
export function validateDateRange(
  fromDate: Date | string | number,
  toDate: Date | string | number
): string | null {
  if (!validators.dateRange(fromDate, toDate)) {
    return "End date must be after start date";
  }
  return null;
}

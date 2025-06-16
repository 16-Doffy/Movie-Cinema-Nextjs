import { buildUrl, fetcher, handleApiError } from '../utils';
import { LoginRequest, RegisterRequest, User } from '../types';

// Constants for error messages
const AUTH_ERRORS = {
  INVALID_CREDENTIALS: 'Invalid email or password',
  EMAIL_EXISTS: 'Email already exists',
  INVALID_TOKEN: 'Invalid or expired token',
  WEAK_PASSWORD: 'Password must be at least 8 characters long',
  INVALID_EMAIL: 'Invalid email format'
} as const;

// Validation functions
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password: string): boolean => {
  return password.length >= 8;
};

/**
 * API module để xử lý xác thực người dùng
 */
export const authApi = {
  /**
   * Đăng nhập người dùng
   * @param data Thông tin đăng nhập
   * @returns Token và thông tin người dùng
   */
  login: async (data: LoginRequest): Promise<{ token: string; user: User } | undefined> => {
    try {
      if (!validateEmail(data.username)) {
        throw new Error(AUTH_ERRORS.INVALID_EMAIL);
      }
      if (!validatePassword(data.password)) {
        throw new Error(AUTH_ERRORS.WEAK_PASSWORD);
      }

      return await fetcher(buildUrl('/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Đăng ký tài khoản mới
   * @param data Thông tin đăng ký
   * @returns Thông báo kết quả
   */
  register: async (data: RegisterRequest): Promise<{ message: string } | undefined> => {
    try {
      if (!validateEmail(data.email)) {
        throw new Error(AUTH_ERRORS.INVALID_EMAIL);
      }
      if (!validatePassword(data.password)) {
        throw new Error(AUTH_ERRORS.WEAK_PASSWORD);
      }

      return await fetcher(buildUrl('/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Đăng xuất người dùng
   * @returns Thông báo kết quả
   */
  logout: async (): Promise<{ message: string } | undefined> => {
    try {
      return await fetcher(buildUrl('/auth/logout'), {
        method: 'POST'
      });
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Xác thực email
   * @param email Email cần xác thực
   * @returns Thông báo kết quả
   */
  verifyEmail: async (email: string): Promise<{ message: string } | undefined> => {
    try {
      if (!validateEmail(email)) {
        throw new Error(AUTH_ERRORS.INVALID_EMAIL);
      }

      return await fetcher(buildUrl('/auth/verify-email'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Đặt lại mật khẩu
   * @param email Email của tài khoản
   * @param token Token xác thực
   * @param newPassword Mật khẩu mới
   * @returns Thông báo kết quả
   */
  resetPassword: async (email: string, token: string, newPassword: string): Promise<{ message: string } | undefined> => {
    try {
      if (!validateEmail(email)) {
        throw new Error(AUTH_ERRORS.INVALID_EMAIL);
      }
      if (!validatePassword(newPassword)) {
        throw new Error(AUTH_ERRORS.WEAK_PASSWORD);
      }
      if (!token?.trim()) {
        throw new Error(AUTH_ERRORS.INVALID_TOKEN);
      }

      return await fetcher(buildUrl('/auth/reset-password'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token, newPassword })
      });
    } catch (error) {
      handleApiError(error);
    }
  }
};
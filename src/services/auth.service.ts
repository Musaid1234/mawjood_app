/**
 * Auth Service
 * Handles all authentication-related API calls
 */

import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';
import { AxiosError } from 'axios';
import { User } from '../store/authStore';

// Types
export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
    refreshToken: string;
  };
}

// RegisterData and LoginData removed - using unified OTP flow
export interface OTPRequestData {
  email?: string;
  phone?: string;
  firstName?: string; // Optional for new users
  lastName?: string; // Optional for new users
}

export interface OTPResponse {
  success: boolean;
  message: string;
  data: {
    email?: string;
    phone?: string;
    isNewUser: boolean;
  };
}

export interface OTPVerifyData {
  email?: string;
  phone?: string;
  otp: string;
}

export type SocialProvider = 'google' | 'apple';

export interface SocialLoginPayload {
  provider: SocialProvider;
  token: string;
  role?: 'USER' | 'BUSINESS_OWNER';
  phone?: string;
}

// Error handler
const handleError = (error: unknown, operation: string): never => {
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    const endpoint = error.config?.url;
    const method = error.config?.method;
    const message = error.response?.data?.message || error.message || 'An error occurred';

    console.error(
      `[AuthService] ${operation} failed`,
      JSON.stringify(
        {
          endpoint,
          method,
          status,
          message,
          data: error.response?.data,
        },
        null,
        2,
      ),
    );

    throw new Error(message);
  }

  console.error(`[AuthService] ${operation} failed with non-Axios error`, error);
  throw error;
};

// Auth Service
export const authService = {
  /**
   * Social login/register (unified flow)
   */
  async socialLogin(data: SocialLoginPayload): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.LOGIN_SOCIAL,
        data
      );
      return response.data;
    } catch (error) {
      return handleError(error, 'socialLogin');
    }
  },

  /**
   * Send OTP to email (unified login/signup - auto-creates if doesn't exist)
   */
  async sendEmailOTP(data: OTPRequestData): Promise<OTPResponse> {
    try {
      const response = await axiosInstance.post<OTPResponse>(API_ENDPOINTS.AUTH.SEND_EMAIL_OTP, data);
      return response.data;
    } catch (error) {
      return handleError(error, 'sendEmailOTP');
    }
  },

  /**
   * Send OTP to phone (unified login/signup - auto-creates if doesn't exist, static OTP 12345)
   */
  async sendPhoneOTP(data: OTPRequestData): Promise<OTPResponse> {
    try {
      const response = await axiosInstance.post<OTPResponse>(API_ENDPOINTS.AUTH.SEND_PHONE_OTP, data);
      return response.data;
    } catch (error) {
      return handleError(error, 'sendPhoneOTP');
    }
  },

  /**
   * Verify email OTP and login
   */
  async verifyEmailOTP(data: OTPVerifyData): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.LOGIN_OTP_EMAIL,
        data,
      );
      return response.data;
    } catch (error) {
      return handleError(error, 'verifyEmailOTP');
    }
  },

  /**
   * Verify phone OTP and login
   */
  async verifyPhoneOTP(data: OTPVerifyData): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.LOGIN_OTP_PHONE,
        data,
      );
      return response.data;
    } catch (error) {
      return handleError(error, 'verifyPhoneOTP');
    }
  },

  /**
   * Get current user
   */
  async getCurrentUser(): Promise<{ success: boolean; message: string; data: User }> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.AUTH.ME);
      return response.data;
    } catch (error) {
      return handleError(error, 'getCurrentUser');
    }
  },
};


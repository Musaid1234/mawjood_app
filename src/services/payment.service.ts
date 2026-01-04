import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';

export interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  paymentMethod?: string;
  transactionId?: string;
  description?: string;
  userId: string;
  businessId: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  business?: {
    id: string;
    name: string;
    slug: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: {
    payments: T[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      pages: number;
    };
  };
}

export interface CreatePaymentData {
  businessId: string;
  amount: number;
  currency?: string;
  description?: string;
  returnUrl?: string;
}

export interface PaymentPageResponse {
  paymentId: string;
  redirectUrl: string;
  transactionRef: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const paymentService = {
  async getMyPayments(params?: {
    page?: number;
    limit?: number;
    businessId?: string;
  }): Promise<PaginatedResponse<Payment>['data']> {
    try {
      const queryParts: string[] = [];
      if (params?.page) queryParts.push(`page=${params.page}`);
      if (params?.limit) queryParts.push(`limit=${params.limit}`);
      if (params?.businessId) queryParts.push(`businessId=${params.businessId}`);
      
      const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
      const response = await axiosInstance.get<PaginatedResponse<Payment>>(
        `/api/payments/my-payments${queryString}`
      );
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching payments:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to fetch payments'
      );
    }
  },

  async createPayment(data: CreatePaymentData): Promise<ApiResponse<PaymentPageResponse>> {
    try {
      const response = await axiosInstance.post<ApiResponse<PaymentPageResponse>>(
        '/api/payments',
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Error creating payment:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to create payment'
      );
    }
  },

  async createMobilePayment(data: CreatePaymentData): Promise<ApiResponse<PaymentPageResponse>> {
    try {
      const response = await axiosInstance.post<ApiResponse<PaymentPageResponse>>(
        API_ENDPOINTS.PAYMENTS.CREATE_MOBILE,
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Error creating mobile payment:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to create mobile payment'
      );
    }
  },
};


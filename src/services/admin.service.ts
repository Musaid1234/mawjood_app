

import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';
import { AxiosError } from 'axios';

// Types
export interface DashboardStats {
  overview: {
    totalUsers: number;
    totalBusinesses: number;
    totalReviews: number;
    totalPayments: number;
  };
  businessStatus: {
    pending: number;
    approved: number;
    rejected: number;
    suspended: number;
  };
  payments: {
    total: number;
    completed: number;
    pending: number;
    totalRevenue: number;
  };
  system: {
    totalCategories: number;
    totalCities: number;
    totalRegions: number;
    activeAdmins: number;
  };
  charts: {
    businessGrowth: Array<{
      month: string;
      year: number;
      count: number;
    }>;
    businessesByCategory: Array<{
      categoryId: string;
      categoryName: string;
      count: number;
    }>;
    businessesByCity: Array<{
      cityId: string;
      cityName: string;
      count: number;
    }>;
    businessesByRegion: Array<{
      regionId: string;
      regionName: string;
      count: number;
    }>;
  };
  pendingApprovals: Array<{
    id: string;
    name: string;
    slug: string;
    status: string;
    createdAt: string;
    user: {
      firstName: string;
      lastName: string;
      email: string;
    };
    category: {
      name: string;
    };
    city: {
      name: string;
    };
  }>;
  recentUsers: Array<{
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    role: string;
    status: string;
    createdAt: string;
  }>;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Error handler
const handleError = (error: unknown): never => {
  if (error instanceof AxiosError) {
    const message = error.response?.data?.message || error.message || 'An error occurred';
    throw new Error(message);
  }
  throw error;
};

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  role: 'BUSINESS_OWNER' | 'ADMIN' | 'USER';
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
  _count?: {
    businesses: number;
    reviews: number;
    favourites: number;
  };
}

export interface UsersResponse {
  users: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Admin Service
export const adminService = {
  /**
   * Get dashboard statistics
   */
  async getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
    try {
      const response = await axiosInstance.get<ApiResponse<DashboardStats>>(
        API_ENDPOINTS.ADMIN.DASHBOARD
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Get all users
   */
  async getAllUsers(params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    status?: string;
  }): Promise<ApiResponse<UsersResponse>> {
    try {
      const response = await axiosInstance.get<ApiResponse<UsersResponse>>(
        API_ENDPOINTS.ADMIN.GET_ALL_USERS,
        { params }
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Get user by ID
   */
  async getUserById(userId: string): Promise<ApiResponse<User>> {
    try {
      const response = await axiosInstance.get<ApiResponse<User>>(
        API_ENDPOINTS.ADMIN.GET_USER_BY_ID(userId)
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Update user
   */
  async updateUser(userId: string, data: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
  }): Promise<ApiResponse<User>> {
    try {
      const response = await axiosInstance.put<ApiResponse<User>>(
        API_ENDPOINTS.ADMIN.UPDATE_USER(userId),
        data
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Update user status
   */
  async updateUserStatus(userId: string, status: string): Promise<ApiResponse<User>> {
    try {
      const response = await axiosInstance.patch<ApiResponse<User>>(
        API_ENDPOINTS.ADMIN.UPDATE_USER_STATUS(userId),
        { status }
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Update user role
   */
  async updateUserRole(userId: string, role: string): Promise<ApiResponse<User>> {
    try {
      const response = await axiosInstance.patch<ApiResponse<User>>(
        API_ENDPOINTS.ADMIN.UPDATE_USER_ROLE(userId),
        { role }
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Delete user
   */
  async deleteUser(userId: string): Promise<ApiResponse<void>> {
    try {
      const response = await axiosInstance.delete<ApiResponse<void>>(
        API_ENDPOINTS.ADMIN.DELETE_USER(userId)
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Get all businesses (admin)
   */
  async getAllBusinesses(params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Promise<ApiResponse<{
    businesses: Business[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }>> {
    try {
      const response = await axiosInstance.get<ApiResponse<{
        businesses: Business[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      }>>(`${API_ENDPOINTS.BUSINESSES.GET_ALL}/admin/all`, { params });
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Get pending businesses
   */
  async getPendingBusinesses(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<ApiResponse<{
    businesses: Business[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }>> {
    try {
      const response = await axiosInstance.get<ApiResponse<{
        businesses: Business[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      }>>(API_ENDPOINTS.ADMIN.GET_PENDING_BUSINESSES, { params });
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Approve business
   */
  async approveBusiness(businessId: string): Promise<ApiResponse<Business>> {
    try {
      const response = await axiosInstance.patch<ApiResponse<Business>>(
        `${API_ENDPOINTS.BUSINESSES.GET_ALL}/${businessId}/approve`
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Reject business
   */
  async rejectBusiness(businessId: string, reason?: string): Promise<ApiResponse<Business>> {
    try {
      const response = await axiosInstance.patch<ApiResponse<Business>>(
        `${API_ENDPOINTS.BUSINESSES.GET_ALL}/${businessId}/reject`,
        { reason }
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Suspend business
   */
  async suspendBusiness(businessId: string): Promise<ApiResponse<Business>> {
    try {
      const response = await axiosInstance.patch<ApiResponse<Business>>(
        API_ENDPOINTS.ADMIN.SUSPEND_BUSINESS(businessId)
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Toggle verified status
   */
  async toggleVerifiedStatus(businessId: string, isVerified: boolean): Promise<ApiResponse<Business>> {
    try {
      const response = await axiosInstance.patch<ApiResponse<Business>>(
        API_ENDPOINTS.ADMIN.VERIFY_BUSINESS(businessId),
        { isVerified }
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Get all reviews (admin)
   */
  async getAllReviews(params?: {
    page?: number;
    limit?: number;
    search?: string;
    deleteRequestStatus?: string;
  }): Promise<ApiResponse<{
    reviews: Review[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }>> {
    try {
      const response = await axiosInstance.get<ApiResponse<{
        reviews: Review[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      }>>(API_ENDPOINTS.ADMIN.GET_ALL_REVIEWS, { params });
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Get pending delete requests
   */
  async getPendingDeleteRequests(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<ApiResponse<{
    reviews: Review[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }>> {
    try {
      const response = await axiosInstance.get<ApiResponse<{
        reviews: Review[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      }>>(API_ENDPOINTS.ADMIN.GET_PENDING_DELETE_REQUESTS, { params });
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Approve delete request
   */
  async approveDeleteRequest(reviewId: string): Promise<ApiResponse<Review>> {
    try {
      const response = await axiosInstance.patch<ApiResponse<Review>>(
        API_ENDPOINTS.ADMIN.APPROVE_DELETE_REQUEST(reviewId)
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Reject delete request
   */
  async rejectDeleteRequest(reviewId: string): Promise<ApiResponse<Review>> {
    try {
      const response = await axiosInstance.patch<ApiResponse<Review>>(
        API_ENDPOINTS.ADMIN.REJECT_DELETE_REQUEST(reviewId)
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Get all payments (Admin)
   */
  async getAllPayments(params?: {
    page?: number;
    limit?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<{
    payments: Payment[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }>> {
    try {
      const response = await axiosInstance.get<ApiResponse<{
        payments: Payment[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      }>>(API_ENDPOINTS.PAYMENTS.GET_ALL_ADMIN, { params });
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * Get all subscriptions (Admin)
   */
  async getAllSubscriptions(params?: {
    page?: number;
    limit?: number;
    status?: string;
    businessId?: string;
    planId?: string;
    search?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<{
    subscriptions: BusinessSubscription[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }>> {
    try {
      const response = await axiosInstance.get<ApiResponse<{
        subscriptions: BusinessSubscription[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      }>>(API_ENDPOINTS.SUBSCRIPTIONS.GET_ALL_ADMIN, { params });
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },
};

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

export interface BusinessSubscription {
  id: string;
  businessId: string;
  planId: string;
  status: 'PENDING' | 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'FAILED';
  startedAt: string;
  endsAt: string;
  cancelledAt?: string;
  price?: string | number;
  discountAmount?: string | number;
  totalAmount?: string | number;
  paymentReference?: string;
  paymentProvider?: string;
  notes?: string;
  metadata?: any;
  plan?: {
    id: string;
    name: string;
    slug: string;
    price: string | number;
    currency: string;
    billingInterval: string;
    intervalCount: number;
    isSponsorPlan: boolean;
  };
  business?: {
    id: string;
    name: string;
    slug: string;
    user?: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  deleteRequestStatus?: string | null;
  createdAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatar?: string | null;
  };
  business: {
    id: string;
    name: string;
    slug: string;
    logo?: string | null;
  };
}

export interface Business {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  isVerified?: boolean;
  createdAt: string;
  logo?: string;
  category: {
    id: string;
    name: string;
  };
  city: {
    id: string;
    name: string;
    region?: {
      id?: string;
      name: string;
      countryId?: string;
    };
  };
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
}


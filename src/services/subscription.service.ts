import axiosInstance from '../lib/axios';

export interface SubscriptionPlan {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: string | number;
  salePrice?: string | number;
  currency: string;
  status: 'DRAFT' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  billingInterval: 'DAY' | 'WEEK' | 'MONTH' | 'YEAR' | 'CUSTOM';
  intervalCount: number;
  customIntervalDays?: number;
  isSponsorPlan?: boolean;
  verifiedBadge?: boolean;
  topPlacement?: boolean;
  allowAdvertisements?: boolean;
  maxAdvertisements?: number;
  couponCode?: string;
  couponType?: 'NONE' | 'PERCENTAGE' | 'AMOUNT';
  couponValue?: string | number;
  couponMaxDiscount?: string | number;
  couponStartsAt?: string;
  couponEndsAt?: string;
  couponUsageLimit?: number;
  notes?: string;
  metadata?: any;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PlansPaginatedResponse {
  success: boolean;
  message: string;
  data: {
    plans?: SubscriptionPlan[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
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
  plan?: SubscriptionPlan;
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
    subscriptions?: T[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
}

export interface AssignSponsorSubscriptionData {
  businessId: string;
  planId?: string; 
  startDate?: string;
  endsAt?: string;
  notes?: string;
}

export const parseDecimal = (value: string | number | undefined | null): number => {
  if (value === undefined || value === null) return 0;
  if (typeof value === 'number') return value;
  const parsed = parseFloat(value);
  return isNaN(parsed) ? 0 : parsed;
};

export const subscriptionService = {
  async getSubscriptionPlans(params?: {
    page?: number;
    limit?: number;
    status?: string;
    includeSponsor?: string;
  }): Promise<PlansPaginatedResponse> {
    try {
      const queryParts: string[] = [];
      if (params?.page) queryParts.push(`page=${params.page}`);
      if (params?.limit) queryParts.push(`limit=${params.limit}`);
      if (params?.status) queryParts.push(`status=${params.status}`);
      if (params?.includeSponsor) queryParts.push(`includeSponsor=${params.includeSponsor}`);
      
      const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
      const response = await axiosInstance.get<PlansPaginatedResponse>(
        `/api/subscription-plans${queryString}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching subscription plans:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to fetch subscription plans'
      );
    }
  },

  async getSubscriptions(params?: {
    page?: number;
    limit?: number;
    businessId?: string;
    status?: string;
  }): Promise<PaginatedResponse<BusinessSubscription>> {
    try {
      const queryParts: string[] = [];
      if (params?.page) queryParts.push(`page=${params.page}`);
      if (params?.limit) queryParts.push(`limit=${params.limit}`);
      if (params?.businessId) queryParts.push(`businessId=${params.businessId}`);
      if (params?.status) queryParts.push(`status=${params.status}`);
      
      const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
      const response = await axiosInstance.get<PaginatedResponse<BusinessSubscription>>(
        `/api/subscriptions${queryString}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching subscriptions:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to fetch subscriptions'
      );
    }
  },

  async createSubscription(data: {
    businessId: string;
    planId: string;
    startDate?: string;
    notes?: string;
  }): Promise<ApiResponse<BusinessSubscription>> {
    try {
      const response = await axiosInstance.post<ApiResponse<BusinessSubscription>>(
        '/api/subscriptions',
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Error creating subscription:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to create subscription'
      );
    }
  },

  // Admin - Assign sponsor subscription (no payment required)
  async assignSponsorSubscription(data: AssignSponsorSubscriptionData): Promise<ApiResponse<BusinessSubscription>> {
    try {
      const response = await axiosInstance.post<ApiResponse<BusinessSubscription>>(
        '/api/subscriptions/admin/assign-sponsor',
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Error assigning sponsor subscription:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to assign sponsor subscription'
      );
    }
  },

  // Subscription Plan Management (Admin)
  async createSubscriptionPlan(data: any): Promise<ApiResponse<SubscriptionPlan>> {
    try {
      const response = await axiosInstance.post<ApiResponse<SubscriptionPlan>>(
        '/api/subscription-plans',
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Error creating subscription plan:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to create subscription plan'
      );
    }
  },

  async updateSubscriptionPlan(id: string, data: any): Promise<ApiResponse<SubscriptionPlan>> {
    try {
      const response = await axiosInstance.patch<ApiResponse<SubscriptionPlan>>(
        `/api/subscription-plans/${id}`,
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Error updating subscription plan:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to update subscription plan'
      );
    }
  },

  async archiveSubscriptionPlan(id: string): Promise<ApiResponse<SubscriptionPlan>> {
    try {
      const response = await axiosInstance.delete<ApiResponse<SubscriptionPlan>>(
        `/api/subscription-plans/${id}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error archiving subscription plan:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to archive subscription plan'
      );
    }
  },
};


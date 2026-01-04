import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';

export enum EnquiryStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  CLOSED = 'CLOSED',
  REJECTED = 'REJECTED',
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string | null;
  status: EnquiryStatus;
  response?: string | null;
  responseDate?: string | null;
  userId: string;
  businessId: string;
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  business?: {
    id: string;
    name: string;
    slug: string;
    email: string;
    phone: string;
    category?: {
      id: string;
      name: string;
      slug: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryFilters {
  page?: number;
  limit?: number;
  status?: EnquiryStatus;
  search?: string;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
}

export interface EnquiryListResponse {
  success: boolean;
  message: string;
  data: {
    enquiries: Enquiry[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export interface UpdateEnquiryStatusData {
  status: EnquiryStatus;
  response?: string;
}

export interface CreateEnquiryData {
  businessId: string;
  name: string;
  phone: string;
  email: string;
  message?: string;
}

export interface EnquiryResponse {
  success: boolean;
  message: string;
  data: Enquiry;
}

export const enquiryService = {
  /**
   * Create a new enquiry
   */
  async createEnquiry(data: CreateEnquiryData): Promise<Enquiry> {
    try {
      const response = await axiosInstance.post<EnquiryResponse>(
        API_ENDPOINTS.ENQUIRIES.CREATE,
        data
      );
      return response.data.data;
    } catch (error: any) {
      console.error('Error creating enquiry:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to create enquiry'
      );
    }
  },

  /**
   * Get enquiry by ID
   */
  async getEnquiryById(id: string): Promise<Enquiry> {
    try {
      const response = await axiosInstance.get<EnquiryResponse>(
        API_ENDPOINTS.ENQUIRIES.GET_BY_ID(id)
      );
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching enquiry:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to fetch enquiry'
      );
    }
  },

  /**
   * Get business enquiries (Business Owner)
   */
  async getBusinessEnquiries(filters?: EnquiryFilters): Promise<EnquiryListResponse['data']> {
    try {
      const queryParts: string[] = [];
      if (filters?.page) queryParts.push(`page=${filters.page}`);
      if (filters?.limit) queryParts.push(`limit=${filters.limit}`);
      if (filters?.status) queryParts.push(`status=${filters.status}`);
      if (filters?.search) queryParts.push(`search=${encodeURIComponent(filters.search)}`);
      if (filters?.startDate) queryParts.push(`startDate=${filters.startDate}`);
      if (filters?.endDate) queryParts.push(`endDate=${filters.endDate}`);
      
      const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
      const response = await axiosInstance.get<EnquiryListResponse>(
        `/api/enquiries/business${queryString}`
      );
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching business enquiries:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to fetch enquiries'
      );
    }
  },

  /**
   * Get user's own enquiries
   */
  async getUserEnquiries(filters?: EnquiryFilters): Promise<EnquiryListResponse['data']> {
    try {
      const queryParts: string[] = [];
      if (filters?.page) queryParts.push(`page=${filters.page}`);
      if (filters?.limit) queryParts.push(`limit=${filters.limit}`);
      if (filters?.status) queryParts.push(`status=${filters.status}`);
      
      const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
      const response = await axiosInstance.get<EnquiryListResponse>(
        `${API_ENDPOINTS.ENQUIRIES.MY_ENQUIRIES}${queryString}`
      );
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching user enquiries:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to fetch enquiries'
      );
    }
  },

  /**
   * Get all enquiries (Admin only)
   */
  async getAllEnquiries(filters?: EnquiryFilters): Promise<EnquiryListResponse['data']> {
    try {
      const queryParts: string[] = [];
      if (filters?.page) queryParts.push(`page=${filters.page}`);
      if (filters?.limit) queryParts.push(`limit=${filters.limit}`);
      if (filters?.status) queryParts.push(`status=${filters.status}`);
      if (filters?.search) queryParts.push(`search=${encodeURIComponent(filters.search)}`);
      if (filters?.categoryId) queryParts.push(`categoryId=${filters.categoryId}`);
      if (filters?.startDate) queryParts.push(`startDate=${filters.startDate}`);
      if (filters?.endDate) queryParts.push(`endDate=${filters.endDate}`);
      
      const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
      const response = await axiosInstance.get<EnquiryListResponse>(
        `/api/enquiries/admin/all${queryString}`
      );
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching all enquiries:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to fetch enquiries'
      );
    }
  },

  /**
   * Update enquiry status
   */
  async updateEnquiryStatus(id: string, data: UpdateEnquiryStatusData): Promise<Enquiry> {
    try {
      const response = await axiosInstance.put<EnquiryResponse>(
        `/api/enquiries/${id}/status`,
        data
      );
      return response.data.data;
    } catch (error: any) {
      console.error('Error updating enquiry status:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to update enquiry'
      );
    }
  },
};


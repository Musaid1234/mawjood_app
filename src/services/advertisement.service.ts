import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';

export interface Advertisement {
  id: string;
  title: string;
  image: string; // API returns 'image' not 'imageUrl'
  imageUrl?: string; // Keep for backward compatibility
  targetUrl?: string | null;
  openInNewTab?: boolean;
  isActive: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
  notes?: string | null;
  countryId?: string | null;
  regionId?: string | null;
  cityId?: string | null;
  categoryId?: string | null;
  adType?: 'CATEGORY' | 'TOP' | 'FOOTER' | 'BUSINESS_LISTING' | 'BLOG_LISTING' | 'HOMEPAGE' | 'HERO_STRIP';
  createdAt: string;
  updatedAt: string;
  city?: { name: string; id: string } | null;
  region?: { name: string; id: string } | null;
  country?: { name: string; id: string } | null;
  category?: { name: string; id: string; slug: string } | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse {
  advertisements: Advertisement[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const handleError = (error: any): never => {
  if (error.response?.data?.message) {
    throw new Error(error.response.data.message);
  }
  if (error.message) {
    throw new Error(error.message);
  }
  throw new Error('An error occurred');
};

export const advertisementService = {
  async getAllAdvertisements(params?: {
    page?: number;
    limit?: number;
    search?: string;
    adType?: string;
    isActive?: string;
  }): Promise<PaginatedResponse> {
    try {
      const queryParams: string[] = [];
      if (params?.page) queryParams.push(`page=${params.page.toString()}`);
      if (params?.limit) queryParams.push(`limit=${params.limit.toString()}`);
      if (params?.search) queryParams.push(`search=${encodeURIComponent(params.search)}`);
      if (params?.adType && params.adType !== 'all') queryParams.push(`adType=${encodeURIComponent(params.adType)}`);
      if (params?.isActive && params.isActive !== 'all') queryParams.push(`isActive=${encodeURIComponent(params.isActive)}`);

      const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
      const url = `${API_ENDPOINTS.ADVERTISEMENTS.GET_ALL}${queryString}`;
      
      const response = await axiosInstance.get<ApiResponse<PaginatedResponse>>(url);
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async getAdvertisementById(id: string): Promise<Advertisement> {
    try {
      const response = await axiosInstance.get<ApiResponse<Advertisement>>(
        API_ENDPOINTS.ADVERTISEMENTS.GET_BY_ID(id)
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async createAdvertisement(formData: FormData): Promise<Advertisement> {
    try {
      const response = await axiosInstance.post<ApiResponse<Advertisement>>(
        API_ENDPOINTS.ADVERTISEMENTS.CREATE,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async updateAdvertisement(id: string, formData: FormData): Promise<Advertisement> {
    try {
      const response = await axiosInstance.patch<ApiResponse<Advertisement>>(
        API_ENDPOINTS.ADVERTISEMENTS.UPDATE(id),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async deleteAdvertisement(id: string): Promise<void> {
    try {
      await axiosInstance.delete(API_ENDPOINTS.ADVERTISEMENTS.DELETE(id));
    } catch (error) {
      return handleError(error);
    }
  },

  async toggleAdvertisementStatus(id: string, isActive: boolean): Promise<Advertisement> {
    try {
      const formData = new FormData();
      formData.append('isActive', String(isActive));
      
      const response = await axiosInstance.patch<ApiResponse<Advertisement>>(
        API_ENDPOINTS.ADVERTISEMENTS.UPDATE(id),
        formData
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async getDisplayAdvertisement(params: {
    locationId?: string | null;
    locationType?: 'city' | 'region' | 'country';
    adType: 'HOMEPAGE' | 'HERO_STRIP' | 'BUSINESS_LISTING' | 'BLOG_LISTING' | 'CATEGORY' | 'TOP' | 'FOOTER';
  }): Promise<Advertisement | null> {
    try {
      const queryParams: string[] = [];
      if (params.locationId) queryParams.push(`locationId=${encodeURIComponent(params.locationId)}`);
      if (params.locationType) queryParams.push(`locationType=${encodeURIComponent(params.locationType)}`);
      if (params.adType) queryParams.push(`adType=${encodeURIComponent(params.adType)}`);

      const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
      const url = `${API_ENDPOINTS.ADVERTISEMENTS.DISPLAY}${queryString}`;
      
      const response = await axiosInstance.get<ApiResponse<Advertisement | null>>(url);
      
      // Map image to imageUrl for backward compatibility
      if (response.data.data && response.data.data.image && !response.data.data.imageUrl) {
        response.data.data.imageUrl = response.data.data.image;
      }
      
      return response.data.data;
    } catch (error) {
      // Return null instead of throwing for display ads (they're optional)
      console.error('Error fetching display advertisement:', error);
      return null;
    }
  },
};

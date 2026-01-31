import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';

export interface Service {
  id: string;
  name: string;
  description?: string;
  price?: number;
  currency?: string;
  duration?: number;
  image?: string;
  youtubeUrl?: string;
}

export interface WorkingHours {
  [key: string]: {
    open: string;
    close: string;
    isClosed?: boolean;
  };
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string | null;
  };
}

export interface ImageObject {
  url: string;
  alt?: string;
}

export interface Business {
  id: string;
  name: string;
  slug: string;
  description: string;
  email: string;
  phone: string;
  whatsapp?: string;
  website?: string;
  address: string;
  latitude?: number;
  longitude?: number;
  logo?: string;
  logoAlt?: string;
  coverImage?: string;
  coverImageAlt?: string;
  images: (string | ImageObject)[]; // Support both string and object formats
  averageRating: number;
  totalReviews: number;
  isVerified: boolean;
  status: string;
  keywords?: string[];
  services?: Service[];
  workingHours?: WorkingHours | null;
  reviews?: Review[];
  crNumber?: string;
  crVerified?: boolean; 
  isFavourite?: boolean;
  promotedUntil?: string | null;
  createdAt?: string;
  updatedAt?: string;
  category: {
    id: string;
    name: string;
    slug: string;
    icon?: string;
  };
  city: {
    id: string;
    name: string;
    slug: string;
  };
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
}

export interface FeaturedBusinessParams {
  limit?: number;
  cityId?: string; // Deprecated: use locationId instead
  locationId?: string;
  locationType?: 'city' | 'region' | 'country';
}

export interface FeaturedBusinessResponse {
  businesses: Business[];
  locationContext?: {
    requested?: { id: string; type: string; name: string };
    applied?: { id: string; type: string; name: string };
    fallbackApplied?: boolean;
  };
}

export const businessService = {
  async getFeaturedBusinesses(params?: FeaturedBusinessParams): Promise<FeaturedBusinessResponse | Business[]> {
    try {
      // Build query string manually (URLSearchParams not fully supported in RN)
      const queryParts: string[] = [];
      if (params?.limit) queryParts.push(`limit=${params.limit}`);
      if (params?.locationId) {
        queryParts.push(`locationId=${params.locationId}`);
        if (params?.locationType) queryParts.push(`locationType=${params.locationType}`);
      } else if (params?.cityId) {
        queryParts.push(`cityId=${params.cityId}`);
      }
      const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';

      const response = await axiosInstance.get(
        `${API_ENDPOINTS.BUSINESSES.FEATURED}${queryString}`
      );
      
      console.log('response of featured businesses :', response.data.data);
      
      // Handle both old format (array) and new format (object with businesses)
      const data = response.data.data;
      if (Array.isArray(data)) {
        // Old format: return as array wrapped in object
        return { businesses: data };
      }
      // New format: return object with businesses array
      return {
        businesses: data?.businesses || [],
        locationContext: data?.locationContext,
      };
    } catch (error) {
      console.error('Error fetching featured businesses:', error);
      throw error;
    }
  },

  async getBusinessBySlug(slug: string): Promise<Business> {
    try {
      const response = await axiosInstance.get(
        API_ENDPOINTS.BUSINESSES.GET_BY_SLUG(slug)
      );
      return response.data.data;
    } catch (error) {
      console.error('Error fetching business:', error);
      throw error;
    }
  },

  async getRecentBusinesses(params?: FeaturedBusinessParams): Promise<Business[]> {
    try {
      // Build query string for recent businesses (sorted by createdAt desc)
      const queryParts: string[] = ['sortBy=createdAt', 'order=desc'];
      if (params?.limit) queryParts.push(`limit=${params.limit}`);
      if (params?.cityId) queryParts.push(`cityId=${params.cityId}`);
      const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';

      const response = await axiosInstance.get(
        `${API_ENDPOINTS.BUSINESSES.GET_ALL}${queryString}`
      );
      
      return response.data.data.businesses;
    } catch (error) {
      console.error('Error fetching recent businesses:', error);
      throw error;
    }
  },

  async searchBusinesses(params: {
    categoryIds?: string[];
    cityId?: string;
    locationId?: string;
    locationType?: 'city' | 'region' | 'country';
    page?: number;
    limit?: number;
    search?: string;
    rating?: number;
    sortBy?: string;
    isVerified?: boolean;
  }): Promise<{ businesses: Business[]; pagination: any; locationContext?: any }> {
    try {
      const queryParts: string[] = [];
      
      if (params.categoryIds && params.categoryIds.length > 0) {
        queryParts.push(`categoryIds=${params.categoryIds.join(',')}`);
      }
      if (params.locationId) {
        queryParts.push(`locationId=${params.locationId}`);
        if (params.locationType) {
          queryParts.push(`locationType=${params.locationType}`);
        }
      } else if (params.cityId) {
        queryParts.push(`cityId=${params.cityId}`);
      }
      if (params.page !== undefined) queryParts.push(`page=${params.page}`);
      if (params.limit !== undefined) queryParts.push(`limit=${params.limit}`);
      if (params.search && params.search.trim()) {
        queryParts.push(`search=${encodeURIComponent(params.search.trim())}`);
      }
      if (params.rating !== undefined && !isNaN(params.rating)) {
        queryParts.push(`rating=${params.rating}`);
      }
      if (params.sortBy && params.sortBy.trim()) {
        queryParts.push(`sortBy=${params.sortBy}`);
      }
      // isVerified should be sent as string 'true' or 'false' if needed (not used with sortBy='verified')
      if (params.isVerified !== undefined && params.sortBy !== 'verified') {
        queryParts.push(`isVerified=${params.isVerified ? 'true' : 'false'}`);
      }
      
      const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';

      const response = await axiosInstance.get(
        `${API_ENDPOINTS.BUSINESSES.GET_ALL}${queryString}`
      );
      
      return {
        businesses: response.data.data.businesses || [],
        pagination: response.data.data.pagination || {},
        locationContext: response.data.data.locationContext,
      };
    } catch (error) {
      console.error('Error searching businesses:', error);
      throw error;
    }
  },

  async unifiedSearch(query: string, cityId?: string, limit: number = 10): Promise<{
    categories: Array<{
      id: string;
      name: string;
      slug: string;
      description?: string;
      icon?: string;
    }>;
    businesses: Array<{
      id: string;
      name: string;
      slug: string;
      category?: { id: string; name: string; slug: string };
      city?: { id: string; name: string; slug: string };
      averageRating?: number;
      isVerified?: boolean;
    }>;
  }> {
    try {
      const queryParts: string[] = [];
      queryParts.push(`query=${encodeURIComponent(query)}`);
      if (cityId) queryParts.push(`cityId=${cityId}`);
      queryParts.push(`limit=${limit}`);
      
      const queryString = queryParts.join('&');
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.BUSINESSES.SEARCH}?${queryString}`
      );
      
      return {
        categories: response.data.data?.categories || [],
        businesses: response.data.data?.businesses || [],
      };
    } catch (error) {
      console.error('Error performing unified search:', error);
      throw error;
    }
  },

  async trackBusinessView(businessId: string): Promise<{ success: boolean }> {
    try {
      const response = await axiosInstance.post(`/api/businesses/${businessId}/view`);
      console.log('response of trackBusinessView', response.data);
      return response.data;
    } catch (error) {
      console.error('Failed to track view:', error);
      return { success: false };
    }
  },

  async getMyBusinesses(): Promise<Business[]> {
    try {
      const response = await axiosInstance.get('/api/businesses/my/businesses');
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to fetch businesses');
    } catch (error) {
      console.error('Error fetching my businesses:', error);
      throw error;
    }
  },

  async getBusinessById(id: string): Promise<Business> {
    try {
      const response = await axiosInstance.get(`/api/businesses/${id}`);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to fetch business');
    } catch (error) {
      console.error('Error fetching business:', error);
      throw error;
    }
  },

  async updateBusiness(id: string, formData: FormData): Promise<Business> {
    try {
      const response = await axiosInstance.put(`/api/businesses/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to update business');
    } catch (error) {
      console.error('Error updating business:', error);
      throw error;
    }
  },

  async deleteBusiness(id: string): Promise<void> {
    try {
      await axiosInstance.delete(`/api/businesses/${id}`);
    } catch (error) {
      console.error('Error deleting business:', error);
      throw error;
    }
  },
};


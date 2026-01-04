import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';

export interface TouristPlaceCity {
  id: string;
  name: string;
  slug: string;
  region?: {
    id: string;
    name: string;
    slug: string;
    country?: {
      id: string;
      name: string;
      slug: string;
    };
  };
}

export interface TouristPlaceAttraction {
  id: string;
  name: string;
  image: string;
  rating?: number | null;
  description?: string | null;
  openTime?: string | null;
  closeTime?: string | null;
  status?: string | null;
  order: number;
}

export interface TouristPlaceBusinessSection {
  id: string;
  title: string;
  categoryIds: string[];
  order: number;
}

export interface TouristPlace {
  id: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  galleryImages?: string[] | null;
  about?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  keywords?: any;
  isActive: boolean;
  city: TouristPlaceCity;
  bestTimeToVisit?: {
    winter?: {
      label: string;
      months: string;
      season: string;
      points: string[];
    };
    summer?: {
      label: string;
      months: string;
      season: string;
      points: string[];
    };
    monsoon?: {
      label: string;
      months: string;
      season: string;
      points: string[];
    };
  } | null;
  attractions?: TouristPlaceAttraction[];
  businessSections?: TouristPlaceBusinessSection[];
  _count?: {
    attractions?: number;
    businessSections?: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const handleError = (error: any): never => {
  console.error('API Error:', error);
  throw new Error(error.response?.data?.message || error.message || 'An unknown error occurred');
};

export const touristPlaceService = {
  // Public: Get all tourist places
  async getAll(params?: {
    limit?: number;
    page?: number;
    citySlug?: string;
    search?: string;
  }): Promise<TouristPlace[]> {
    try {
      const queryParts: string[] = [];
      if (params?.limit) queryParts.push(`limit=${params.limit}`);
      if (params?.page) queryParts.push(`page=${params.page}`);
      if (params?.citySlug) queryParts.push(`citySlug=${encodeURIComponent(params.citySlug)}`);
      if (params?.search) queryParts.push(`search=${encodeURIComponent(params.search)}`);
      
      const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
      
      const response = await axiosInstance.get<ApiResponse<{
        touristPlaces: TouristPlace[];
        pagination: any;
      }>>(`${API_ENDPOINTS.TOURIST_PLACES.GET_ALL}${queryString}`);
      
      return response.data.data.touristPlaces || [];
    } catch (error) {
      return handleError(error);
    }
  },

  // Public: Get tourist place by slug
  async getBySlug(slug: string): Promise<TouristPlace> {
    try {
      const response = await axiosInstance.get<ApiResponse<TouristPlace>>(
        API_ENDPOINTS.TOURIST_PLACES.GET_BY_SLUG(slug)
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  // Admin: Get all tourist places (including inactive)
  async getAllAdmin(params?: {
    page?: number;
    limit?: number;
    cityId?: string;
    citySlug?: string;
    search?: string;
    isActive?: boolean;
  }): Promise<ApiResponse<{
    touristPlaces: TouristPlace[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }>> {
    try {
      const queryParts: string[] = [];
      if (params?.page) queryParts.push(`page=${params.page}`);
      if (params?.limit) queryParts.push(`limit=${params.limit}`);
      if (params?.cityId) queryParts.push(`cityId=${encodeURIComponent(params.cityId)}`);
      if (params?.citySlug) queryParts.push(`citySlug=${encodeURIComponent(params.citySlug)}`);
      if (params?.search) queryParts.push(`search=${encodeURIComponent(params.search)}`);
      if (params?.isActive !== undefined) queryParts.push(`isActive=${params.isActive}`);
      
      const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
      const response = await axiosInstance.get<ApiResponse<{
        touristPlaces: TouristPlace[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      }>>(`${API_ENDPOINTS.TOURIST_PLACES.GET_ALL_ADMIN}${queryString}`);
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  // Admin: Get tourist place by slug (including inactive)
  async getBySlugAdmin(slug: string): Promise<TouristPlace> {
    try {
      const response = await axiosInstance.get<ApiResponse<TouristPlace>>(
        API_ENDPOINTS.TOURIST_PLACES.GET_BY_SLUG_ADMIN(slug)
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  // Admin: Get tourist place by ID
  async getById(id: string): Promise<TouristPlace> {
    try {
      const response = await axiosInstance.get<ApiResponse<TouristPlace>>(
        API_ENDPOINTS.TOURIST_PLACES.GET_BY_ID(id)
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  // Admin: Create tourist place
  async create(formData: FormData): Promise<TouristPlace> {
    try {
      const response = await axiosInstance.post<ApiResponse<TouristPlace>>(
        API_ENDPOINTS.TOURIST_PLACES.CREATE,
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

  // Admin: Update tourist place
  async update(id: string, formData: FormData): Promise<TouristPlace> {
    try {
      const response = await axiosInstance.put<ApiResponse<TouristPlace>>(
        API_ENDPOINTS.TOURIST_PLACES.UPDATE(id),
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

  // Admin: Delete tourist place
  async delete(id: string): Promise<void> {
    try {
      await axiosInstance.delete(API_ENDPOINTS.TOURIST_PLACES.DELETE(id));
    } catch (error) {
      return handleError(error);
    }
  },
};

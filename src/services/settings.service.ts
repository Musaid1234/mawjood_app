/**
 * Settings Service
 * Handles all user profile and settings-related API calls
 */

import axiosInstance from '../lib/axios';
import { AxiosError } from 'axios';
import { API_ENDPOINTS } from '../config/api.config';

// Types
export interface UserProfile {
  id: string;
  email: string | null;
  phone: string | null;
  firstName: string;
  lastName: string;
  role: string;
  status: string;
  avatar: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileData {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  avatar?: {
    uri: string;
    type: string;
    fileName: string;
  };
}

export interface ProfileResponse {
  success: boolean;
  message: string;
  data: UserProfile;
}

// Site Settings Types
export interface FeaturedSectionCard {
  id: string;
  name: string;
  image?: string;
  slug: string;
  description?: string;
  categoryId?: string;
}

export interface FeaturedSectionSettings {
  id: string;
  title: string;
  subtitle?: string;
  layout?: 'grid' | 'carousel';
  cardsPerRow?: number;
  parentCategoryId?: string;
  items?: FeaturedSectionCard[];
}

export interface SiteSettings {
  currency?: string;
  featuredSections?: FeaturedSectionSettings[];
  [key: string]: unknown;
}

export interface SiteSettingsResponse {
  success: boolean;
  message: string;
  data: SiteSettings;
}

// Error handler
const handleError = (error: unknown, operation: string): never => {
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    const endpoint = error.config?.url;
    const method = error.config?.method;
    const message = error.response?.data?.message || error.message || 'An error occurred';

    console.error(
      `[SettingsService] ${operation} failed`,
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

  console.error(`[SettingsService] ${operation} failed with non-Axios error`, error);
  throw error;
};

// Settings Service
export const settingsService = {
  /**
   * Get user profile
   */
  async getProfile(): Promise<UserProfile> {
    try {
      const response = await axiosInstance.get<{ data: UserProfile }>('api/users/profile');
      return response.data.data;
    } catch (error) {
      return handleError(error, 'getProfile');
    }
  },

  /**
   * Update user profile
   */
  async updateProfile(data: UpdateProfileData): Promise<UserProfile> {
    try {
      const formData = new FormData();
      formData.append('firstName', data.firstName);
      formData.append('lastName', data.lastName);
      
      if (data.email !== undefined) {
        formData.append('email', data.email);
      }
      
      if (data.phone !== undefined) {
        formData.append('phone', data.phone);
      }
      
      if (data.avatar) {
        formData.append('avatar', {
          uri: data.avatar.uri,
          type: data.avatar.type,
          name: data.avatar.fileName || 'photo.jpg',
        } as any);
      }

      const response = await axiosInstance.put<{ data: UserProfile }>(
        'api/users/profile',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data.data;
    } catch (error) {
      return handleError(error, 'updateProfile');
    }
  },

  /**
   * Fetch site settings
   */
  async fetchSiteSettings(): Promise<SiteSettings> {
    try {
      const response = await axiosInstance.get<SiteSettingsResponse>(
        API_ENDPOINTS.SETTINGS.SITE
      );
      return response.data.data ?? {};
    } catch (error) {
      console.error('Error fetching site settings:', error);
      // Return empty object if settings fail to load
      return {};
    }
  },
};


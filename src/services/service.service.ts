import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';

export interface Service {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency?: string;
  duration?: number;
  image?: string;
  youtubeUrl?: string;
  businessId: string;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessWithServices {
  id: string;
  name: string;
  slug: string;
  logo: string;
  services: Service[];
}

export const serviceService = {
  async getMyServices(): Promise<BusinessWithServices[]> {
    try {
      const response = await axiosInstance.get('/api/businesses/my/services');
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to fetch services');
    } catch (error) {
      console.error('Error fetching my services:', error);
      throw error;
    }
  },

  async deleteService(serviceId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await axiosInstance.delete(`/api/businesses/services/${serviceId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting service:', error);
      throw error;
    }
  },
};


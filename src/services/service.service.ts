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

  async createService(businessId: string, data: {
    name: string;
    description?: string;
    price: number;
    currency?: string;
    duration?: number;
    youtubeUrl?: string;
    image?: { uri: string; type: string; name: string };
  }): Promise<Service> {
    try {
      const formData = new FormData();
      
      formData.append('name', data.name);
      formData.append('price', data.price.toString());
      
      if (data.description) {
        formData.append('description', data.description);
      }
      if (data.currency) {
        formData.append('currency', data.currency);
      }
      if (data.duration) {
        formData.append('duration', data.duration.toString());
      }
      if (data.youtubeUrl) {
        formData.append('youtubeUrl', data.youtubeUrl);
      }
      if (data.image) {
        formData.append('image', data.image as any);
      }
      
      const response = await axiosInstance.post(`/api/businesses/${businessId}/services`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data;
    } catch (error) {
      console.error('Error creating service:', error);
      throw error;
    }
  },

  async updateService(serviceId: string, data: {
    name: string;
    description?: string;
    price: number;
    currency?: string;
    duration?: number;
    youtubeUrl?: string;
    image?: { uri: string; type: string; name: string };
  }): Promise<Service> {
    try {
      const formData = new FormData();
      
      formData.append('name', data.name);
      formData.append('price', data.price.toString());
      
      if (data.description) {
        formData.append('description', data.description);
      }
      if (data.currency) {
        formData.append('currency', data.currency);
      }
      if (data.duration) {
        formData.append('duration', data.duration.toString());
      }
      if (data.youtubeUrl) {
        formData.append('youtubeUrl', data.youtubeUrl);
      }
      if (data.image) {
        formData.append('image', data.image as any);
      }
      
      const response = await axiosInstance.put(`/api/businesses/services/${serviceId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data;
    } catch (error) {
      console.error('Error updating service:', error);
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


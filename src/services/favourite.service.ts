import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';
import { AxiosError } from 'axios';
import { Business } from './business.service';

interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}

export interface Favourite {
  id: string;
  businessId: string;
  userId: string;
  business?: Business;
  createdAt?: string;
}

const handleError = (error: unknown): never => {
  if (error instanceof AxiosError) {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    throw new Error(message);
  }

  if (error instanceof Error) {
    throw error;
  }

  throw new Error('Something went wrong');
};

export const favouriteService = {
  async add(businessId: string): Promise<ApiResponse> {
    try {
      const response = await axiosInstance.post<ApiResponse>(
        API_ENDPOINTS.USERS.FAVOURITES.ADD,
        { businessId }
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async remove(businessId: string): Promise<ApiResponse> {
    try {
      const response = await axiosInstance.delete<ApiResponse>(
        API_ENDPOINTS.USERS.FAVOURITES.REMOVE(businessId)
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async list(): Promise<Favourite[]> {
    try {
      const response = await axiosInstance.get<ApiResponse<Favourite[]>>(
        API_ENDPOINTS.USERS.FAVOURITES.GET_ALL
      );
      return response.data.data || [];
    } catch (error) {
      return handleError(error);
    }
  },
};

import { AxiosError } from 'axios';
import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';

export interface Review {
  id: string;
  rating: number;
  comment: string;
  userId: string;
  businessId: string;
  deleteRequestStatus?: string | null; // PENDING, APPROVED, REJECTED, null
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string | null;
  };
  business?: {
    id: string;
    name: string;
    slug: string;
    logo?: string | null;
  };
}

export interface CreateReviewPayload {
  rating: number;
  comment?: string;
  businessId: string;
}

interface ReviewsResponse {
  reviews: Review[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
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

export const reviewService = {
  async createReview(payload: CreateReviewPayload): Promise<Review> {
    try {
      const response = await axiosInstance.post<ApiResponse<Review>>(
        API_ENDPOINTS.REVIEWS.CREATE,
        payload
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async getBusinessReviews(businessId: string, page: number = 1, limit: number = 10): Promise<ReviewsResponse> {
    try {
      const response = await axiosInstance.get<ApiResponse<ReviewsResponse>>(
        `${API_ENDPOINTS.REVIEWS.GET_BUSINESS(businessId)}?page=${page}&limit=${limit}`
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async getMyReviews(): Promise<Review[]> {
    try {
      const response = await axiosInstance.get<ApiResponse<Review[]>>('/api/businesses/my/reviews');
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to fetch reviews');
    } catch (error) {
      console.error('Error fetching my reviews:', error);
      return handleError(error);
    }
  },

  async deleteReview(reviewId: string): Promise<void> {
    try {
      const response = await axiosInstance.delete(`/api/reviews/${reviewId}`);
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to request review deletion');
      }
    } catch (error) {
      console.error('Error requesting review deletion:', error);
      return handleError(error);
    }
  },
};

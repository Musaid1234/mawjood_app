import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';

export interface DashboardStats {
  totalListings: number;
  activeListings: number;
  pendingListings: number;
  totalViews: number;
  todayViews: number;
  totalReviews: number;
  averageRating: number;
  totalFavourites: number;
  totalBlogs: number;
}

export interface ViewsTrend {
  date: string;
  count: number;
}

export interface RecentReview {
  id: string;
  rating: number;
  comment: string | null;
  businessName: string;
  userName: string;
  userAvatar: string | null;
  createdAt: string;
}

export interface DashboardResponse {
  success: boolean;
  data: {
    overview: DashboardStats;
    viewsTrend: ViewsTrend[];
    recentReviews: RecentReview[];
  };
}

export const analyticsService = {
  async getDashboardStats(): Promise<DashboardResponse['data']> {
    try {
      const response = await axiosInstance.get<DashboardResponse>(
        API_ENDPOINTS.ANALYTICS.DASHBOARD
      );
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching dashboard stats:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to fetch dashboard stats'
      );
    }
  },
};


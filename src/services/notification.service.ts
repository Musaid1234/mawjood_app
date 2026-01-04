import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationsResponse {
  success: boolean;
  message: string;
  data: {
    notifications: Notification[];
    unreadCount: number;
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
}

export interface UnreadCountResponse {
  success: boolean;
  message: string;
  data: {
    count: number;
  };
}

export const notificationService = {
  async getNotifications(page: number = 1, limit: number = 20, unreadOnly: boolean = false): Promise<NotificationsResponse['data']> {
    try {
      const response = await axiosInstance.get<NotificationsResponse>(API_ENDPOINTS.NOTIFICATIONS, {
        params: { page, limit, unreadOnly: unreadOnly.toString() }
      });
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to fetch notifications');
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  },

  async getUnreadCount(): Promise<number> {
    try {
      const response = await axiosInstance.get<UnreadCountResponse>(API_ENDPOINTS.NOTIFICATIONS_UNREAD_COUNT);
      if (response.data.success) {
        return response.data.data.count;
      }
      throw new Error(response.data.message || 'Failed to fetch unread count');
    } catch (error) {
      console.error('Error fetching unread count:', error);
      throw error;
    }
  },

  async markAsRead(notificationId: string): Promise<void> {
    try {
      await axiosInstance.patch(`${API_ENDPOINTS.NOTIFICATIONS}/${notificationId}/read`);
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  },

  async markAllAsRead(): Promise<void> {
    try {
      await axiosInstance.patch(API_ENDPOINTS.NOTIFICATIONS_READ_ALL);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  },

  async deleteNotification(notificationId: string): Promise<void> {
    try {
      await axiosInstance.delete(`${API_ENDPOINTS.NOTIFICATIONS}/${notificationId}`);
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  },
};


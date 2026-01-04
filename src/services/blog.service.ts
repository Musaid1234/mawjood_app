import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';

export interface BlogAuthor {
  id: string;
  firstName: string;
  lastName: string;
  avatar?: string | null;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  blogCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Blog {
  id: string;
  slug: string;
  title: string;
  content: string;
  image?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  tags?: string[] | null;
  published?: boolean;
  status?: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED';
  scheduledAt?: string | null;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
  author: BlogAuthor;
  categories?: BlogCategory[];
}

export interface BlogResponse {
  success: boolean;
  message: string;
  data: {
    blogs: Blog[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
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

export const blogService = {
  async getBlogs(limit: number = 3, page: number = 1): Promise<Blog[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.BLOGS.GET_ALL, {
        params: { limit, page },
      });
      return response.data.data.blogs || [];
    } catch (error) {
      console.error('Error fetching blogs:', error);
      throw error;
    }
  },

  async getBlogsWithPagination(limit: number = 20, page: number = 1): Promise<BlogResponse['data']> {
    try {
      const response = await axiosInstance.get<BlogResponse>(API_ENDPOINTS.BLOGS.GET_ALL, {
        params: { limit, page },
      });
      return response.data.data;
    } catch (error) {
      console.error('Error fetching blogs:', error);
      throw error;
    }
  },

  async getBlogBySlug(slug: string): Promise<Blog> {
    try {
      const response = await axiosInstance.get(
        API_ENDPOINTS.BLOGS.GET_BY_SLUG(slug)
      );
      return response.data.data;
    } catch (error) {
      console.error('Error fetching blog:', error);
      throw error;
    }
  },

  // Admin: Get all blogs (including unpublished)
  async getAllBlogsAdmin(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<ApiResponse<{
    blogs: Blog[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }>> {
    try {
      const queryParams: string[] = [];
      if (params?.page) queryParams.push(`page=${params.page}`);
      if (params?.limit) queryParams.push(`limit=${params.limit}`);
      if (params?.search) queryParams.push(`search=${encodeURIComponent(params.search)}`);
      const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
      const response = await axiosInstance.get<ApiResponse<{
        blogs: Blog[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      }>>(`${API_ENDPOINTS.BLOGS.GET_ALL_ADMIN}${queryString}`);
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  // Admin: Get blog by ID
  async getBlogById(id: string): Promise<Blog> {
    try {
      const response = await axiosInstance.get<ApiResponse<Blog>>(API_ENDPOINTS.BLOGS.GET_BY_ID(id));
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  // Admin: Create blog
  async createBlog(blogData: FormData): Promise<Blog> {
    try {
      const response = await axiosInstance.post<ApiResponse<Blog>>(API_ENDPOINTS.BLOGS.CREATE, blogData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  // Admin: Update blog
  async updateBlog(id: string, blogData: FormData): Promise<Blog> {
    try {
      const response = await axiosInstance.put<ApiResponse<Blog>>(API_ENDPOINTS.BLOGS.UPDATE(id), blogData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  // Admin: Delete blog
  async deleteBlog(id: string): Promise<void> {
    try {
      await axiosInstance.delete(API_ENDPOINTS.BLOGS.DELETE(id));
    } catch (error) {
      return handleError(error);
    }
  },

  // Blog Categories
  async getCategories(): Promise<BlogCategory[]> {
    try {
      const response = await axiosInstance.get<ApiResponse<{
        categories: BlogCategory[];
      }>>(API_ENDPOINTS.BLOG_CATEGORIES.GET_ALL);
      return response.data.data.categories || [];
    } catch (error) {
      return handleError(error);
    }
  },

  async createCategory(payload: { name: string; slug?: string; description?: string }): Promise<BlogCategory> {
    try {
      const response = await axiosInstance.post<ApiResponse<BlogCategory>>(
        API_ENDPOINTS.BLOG_CATEGORIES.CREATE,
        payload
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async updateCategory(
    id: string,
    payload: { name?: string; slug?: string; description?: string }
  ): Promise<BlogCategory> {
    try {
      const response = await axiosInstance.patch<ApiResponse<BlogCategory>>(
        API_ENDPOINTS.BLOG_CATEGORIES.UPDATE(id),
        payload
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async deleteCategory(id: string): Promise<void> {
    try {
      await axiosInstance.delete(API_ENDPOINTS.BLOG_CATEGORIES.DELETE(id));
    } catch (error) {
      return handleError(error);
    }
  },
};

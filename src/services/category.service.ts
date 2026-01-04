import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  image: string | null;
  order: number;
  parentId: string | null;
  createdAt?: string;
  updatedAt?: string;
  subcategories: Category[];
  _count?: {
    businesses?: number;
    subcategories?: number;
  };
}

export interface CategoryResponse {
  success: boolean;
  message: string;
  data: {
    categories: Category[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
}

export const categoryService = {
  async fetchCategories(page: number = 1, limit: number = 100, search?: string): Promise<Category[]> {
    try {
      const searchParam = search ? `&search=${encodeURIComponent(search)}` : '';
      const response = await axiosInstance.get<CategoryResponse>(
        `${API_ENDPOINTS.CATEGORIES.GET_ALL}?page=${page}&limit=${limit}${searchParam}`
      );
      console.log('response of categories :',response.data.data.categories);
      return response.data.data.categories;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },

  async fetchCategoriesWithPagination(page: number = 1, limit: number = 20, search?: string): Promise<CategoryResponse['data']> {
    try {
      const searchParam = search ? `&search=${encodeURIComponent(search)}` : '';
      const response = await axiosInstance.get<CategoryResponse>(
        `${API_ENDPOINTS.CATEGORIES.GET_ALL}?page=${page}&limit=${limit}${searchParam}`
      );
      return response.data.data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },

  async fetchCategoryBySlug(slug: string): Promise<Category> {
    try {
      const response = await axiosInstance.get(
        API_ENDPOINTS.CATEGORIES.GET_BY_SLUG(slug)
      );
      return response.data.data;
    } catch (error) {
      console.error('Error fetching category:', error);
      throw error;
    }
  },

  async createCategory(formData: FormData): Promise<Category> {
    try {
      const response = await axiosInstance.post(
        API_ENDPOINTS.CATEGORIES.CREATE,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data.data;
    } catch (error) {
      console.error('Error creating category:', error);
      throw error;
    }
  },

  async updateCategory(id: string, formData: FormData): Promise<Category> {
    try {
      const response = await axiosInstance.put(
        API_ENDPOINTS.CATEGORIES.UPDATE(id),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data.data;
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  },

  async deleteCategory(id: string): Promise<void> {
    try {
      await axiosInstance.delete(API_ENDPOINTS.CATEGORIES.DELETE(id));
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  },
};


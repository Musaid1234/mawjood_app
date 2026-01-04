import { create } from 'zustand';
import { categoryService, Category } from '../services/category.service';

interface CategoryState {
  categories: Category[];
  selectedCategory: Category | null;
  loading: boolean;
  error: string | null;
  hasLoaded: boolean;
  fetchCategories: (forceRefresh?: boolean) => Promise<void>;
  setSelectedCategory: (category: Category | null) => void;
  clearError: () => void;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  selectedCategory: null,
  loading: false,
  error: null,
  hasLoaded: false,

  fetchCategories: async (forceRefresh = false) => {
    const { hasLoaded, loading } = get();

    // Prevent duplicate requests
    if (loading) return;

    if (!forceRefresh && hasLoaded && get().categories.length > 0) return;

    set({ loading: true, error: null });

    try {
      const categories = await categoryService.fetchCategories(1, 100);
      
      set({
        categories,
        loading: false,
        hasLoaded: true,
        error: null,
      });
    } catch (error) {
      console.error('Error fetching categories:', error);
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch categories',
        loading: false,
      });
    }
  },

  setSelectedCategory: (category) => {
    set({ selectedCategory: category });
  },

  clearError: () => {
    set({ error: null });
  },
}));


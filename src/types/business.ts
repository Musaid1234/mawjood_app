export interface BusinessSearchFilters {
  search?: string;
  categoryId?: string;
  rating?: string;
  priceLevel?: string;
  sortBy?: 'newest' | 'rating' | 'reviews' | 'az';
}

export interface BusinessPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

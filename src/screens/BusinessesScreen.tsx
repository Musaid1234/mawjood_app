import React, { useState, useEffect, useRef } from 'react';
import { View, ActivityIndicator, FlatList } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useQuery } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { Header } from '../components/common/Header';
import { BusinessListCard } from '../components/common/BusinessListCard';
import { AdvertisementBanner } from '../components/home/AdvertisementBanner';
import { BusinessFilters, BusinessFiltersState, BusinessPagination } from '../components/businesses';
import { businessService, Business } from '../services/business.service';
import { categoryService, Category } from '../services/category.service';
import { useCityStore } from '../store/cityStore';

const PAGE_LIMIT = 10;

const BusinessesScreen = () => {
  const { selectedLocation, selectedCity } = useCityStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState<BusinessFiltersState>({
    categoryId: '',
    rating: '',
    sortBy: 'popular',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [filtersExpanded, setFiltersExpanded] = useState(true);
  const searchTimeoutRef = useRef<any>(null);

  const { data: categoriesData } = useQuery<Category[]>({
    queryKey: ['categories-all'],
    queryFn: async () => {
      const response = await categoryService.fetchCategoriesWithPagination(1, 100);
      return response.categories;
    },
  });

  // Debounce search query
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setCurrentPage(1); // Reset to first page when search changes
    }, 500);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  const updateFilters = (updates: Partial<BusinessFiltersState>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
    setCurrentPage(1);
  };

  const handleSearchSubmit = () => {
    setDebouncedSearch(searchQuery.trim());
    setCurrentPage(1);
  };

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
  };

  // Get location filter
  const locationFilterId = selectedLocation?.id ?? selectedCity?.id;
  const locationFilterType = selectedLocation?.type ?? 'city';

  const {
    data,
    isLoading,
    isFetching,
    error,
    isError,
  } = useQuery<{ businesses: Business[]; pagination: any; locationContext?: any }>({
    queryKey: ['businesses', currentPage, locationFilterId, locationFilterType, filters, debouncedSearch],
    queryFn: () =>
      businessService.searchBusinesses({
        page: currentPage,
        limit: PAGE_LIMIT,
        locationId: locationFilterId,
        locationType: locationFilterType,
        categoryIds: filters.categoryId ? [filters.categoryId] : undefined,
        search: debouncedSearch.length ? debouncedSearch : undefined,
        sortBy: filters.sortBy,
        rating: filters.rating ? Number(filters.rating) : undefined,
      }),
    enabled: !!selectedCity || !!selectedLocation,
  });

  useEffect(() => {
    if (isError && error instanceof Error) {
      Toast.show({
        type: 'error',
        text1: 'Unable to load businesses',
        text2: error.message,
      });
    }
  }, [isError, error]);

  const categories: Category[] = categoriesData || [];
  const businesses: Business[] = data?.businesses || [];
  const pagination = data?.pagination || { total: 0, totalPages: 1, page: 1 };
  const locationContext = data?.locationContext;

  const handleFilterChange = (key: keyof BusinessFiltersState, value: string) => {
    updateFilters({ [key]: value });
  };

  const isListEmpty = !isLoading && businesses.length === 0;

  const locationName = (selectedLocation || selectedCity)?.name || '';

  return (
    <View className="flex-1 bg-gray-50">
      <Header
        title={`All Businesses${locationName ? ` in ${locationName}` : ''}`}
        subtitle="Discover the best local businesses"
        showSearch
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
        searchPlaceholder="Search businesses"
      />

      {locationContext?.fallbackApplied && locationContext.applied && (
        <View className="mx-4 mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <Text className="text-sm text-blue-800">
            <Text className="font-semibold">Note:</Text> No businesses found in{' '}
            {locationContext.requested?.name || 'the selected location'}. Showing results from{' '}
            <Text className="font-semibold">{locationContext.applied.name}</Text> (
            {locationContext.applied.type}).
          </Text>
        </View>
      )}

      <BusinessFilters
        categories={categories}
        filters={filters}
        isExpanded={filtersExpanded}
        onToggleExpand={() => setFiltersExpanded((prev) => !prev)}
        onFilterChange={handleFilterChange}
      />

      {/* Advertisement Banner */}
      {/* <AdvertisementBanner adType="BUSINESS_LISTING" /> */}

      {isLoading ? (
        <View className="py-16 items-center">
          <ActivityIndicator size="large" color="#1c4233" />
          <Text className="text-gray-600 mt-3">Loading businesses...</Text>
        </View>
      ) : isListEmpty ? (
        <View className="mx-4 mt-6 py-16 items-center bg-white rounded-2xl">
          <Icon name="store-off-outline" size={48} color="#9ca3af" />
          <Text className="text-base font-semibold text-gray-700 mt-3">No businesses found</Text>
          <Text className="text-sm text-gray-500 mt-1">Try adjusting your search or filters</Text>
        </View>
      ) : (
        <FlatList
          data={businesses}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className=" ">
              <BusinessListCard business={item} onPress={() => {}} showCategory />
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 24, paddingTop: 8 }}
          ListFooterComponent={
            <View>
              <BusinessPagination
                currentPage={pagination.page || currentPage}
                totalPages={pagination.totalPages || 1}
                onPageChange={setCurrentPage}
              />
              {isFetching && !isLoading && (
                <View className="py-4 items-center">
                  <ActivityIndicator size="small" color="#1c4233" />
                </View>
              )}
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

export default BusinessesScreen;

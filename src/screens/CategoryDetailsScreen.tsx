import React, { useState, useEffect, useCallback } from 'react';
import { View, ScrollView, FlatList, TouchableOpacity, RefreshControl, StatusBar, Image, TextInput, Modal } from 'react-native';
import { Chip, ActivityIndicator, Menu, Button } from 'react-native-paper';
import { Text } from '../components/common/Text';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useRoute, useNavigation, RouteProp, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { RootStackParamList } from '../navigation/types';
import { categoryService, Category } from '../services/category.service';
import { businessService, Business } from '../services/business.service';
import { useCityStore } from '../store/cityStore';
import { BusinessListCard } from '../components/common/BusinessListCard';
import { BusinessListSkeleton } from '../components/skeletons/CategorySkeleton';

type CategoryDetailsRouteProp = RouteProp<RootStackParamList, 'CategoryDetails'>;
type CategoryDetailsNavigationProp = NativeStackNavigationProp<RootStackParamList, 'CategoryDetails'>;

type FiltersState = {
  search: string;
  rating: string;
  sortBy: string;
};

const SORT_OPTIONS = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating_high', label: 'Rating: High to Low' },
  { value: 'rating_low', label: 'Rating: Low to High' },
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'verified', label: 'Verified First' },
  { value: 'not_verified', label: 'Not Verified First' },
  { value: 'name_asc', label: 'Alphabetical (A-Z)' },
  { value: 'name_desc', label: 'Alphabetical (Z-A)' },
];

const CategoryDetailsScreen = () => {
  const route = useRoute<CategoryDetailsRouteProp>();
  const navigation = useNavigation<CategoryDetailsNavigationProp>();
  const { categorySlug } = route.params;
  const { selectedCity, selectedLocation } = useCityStore();

  const [currentPage, setCurrentPage] = useState(1);
  const [allBusinesses, setAllBusinesses] = useState<Business[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState<FiltersState>({
    search: '',
    rating: '',
    sortBy: 'popular',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [sortMenuVisible, setSortMenuVisible] = useState(false);
  const [locationContext, setLocationContext] = useState<{
    requested?: { id: string; type: string; name: string };
    applied?: { id: string; type: string; name: string };
    fallbackApplied?: boolean;
  } | null>(null);

  const limit = 20;

  const updateFilters = (updates: Partial<FiltersState>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
    setCurrentPage(1);
    setAllBusinesses([]);
  };

  const handleSearchSubmit = () => {
    updateFilters({ search: searchTerm.trim() });
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    updateFilters({ search: '' });
  };

  const {
    data: category,
    isLoading: categoryLoading,
    isError: categoryError,
    refetch: refetchCategory,
  } = useQuery({
    queryKey: ['category', categorySlug],
    queryFn: () => categoryService.fetchCategoryBySlug(categorySlug),
  });

  const queryClient = useQueryClient();

  const hasSubcategories = category && category.subcategories && category.subcategories.length > 0;

  // Get effective location
  const effectiveLocationId = selectedLocation?.id || selectedCity?.id;
  const effectiveLocationType = selectedLocation?.type || 'city';

  const {
    data: businessData,
    isLoading: businessesLoading,
    refetch: refetchBusinesses,
  } = useQuery<{ 
    businesses: Business[]; 
    pagination: { total?: number; totalPages?: number };
    locationContext?: any;
  }>({
    queryKey: [
      'categoryBusinesses',
      category?.id,
      effectiveLocationId,
      effectiveLocationType,
      currentPage,
      filters.search,
      filters.rating,
      filters.sortBy,
    ],
    queryFn: () =>
      businessService.searchBusinesses({
        categoryIds: category?.id ? [category.id] : [],
        locationId: effectiveLocationId,
        locationType: effectiveLocationType,
        page: currentPage,
        limit,
        search: filters.search.trim() || undefined,
        rating: filters.rating ? Number(filters.rating) : undefined,
        sortBy: filters.sortBy === 'newest' ? undefined : filters.sortBy,
      }),
    enabled: !!category && !hasSubcategories,
    staleTime: 0,
    gcTime: 0, // Don't cache - always fetch fresh data
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (businessData?.businesses) {
      if (currentPage === 1) {
        setAllBusinesses(businessData.businesses);
      } else {
        setAllBusinesses((prev) => [...prev, ...businessData.businesses]);
      }
    } else if (currentPage === 1 && !businessesLoading) {
      setAllBusinesses([]);
    }
    if (businessData?.locationContext) {
      setLocationContext(businessData.locationContext);
    }
  }, [businessData, currentPage, businessesLoading]);

  useEffect(() => {
    setCurrentPage(1);
    setAllBusinesses([]);
  }, [category?.id, effectiveLocationId, effectiveLocationType, filters.search, filters.rating, filters.sortBy]);

  // Reset state and refetch when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      // Reset all state when screen is focused
      setCurrentPage(1);
      setAllBusinesses([]);
      setSearchTerm('');
      setFilters({
        search: '',
        rating: '',
        sortBy: 'popular',
      });
      setLocationContext(null);
      
      // Invalidate and refetch queries
      if (category?.id) {
        queryClient.invalidateQueries({
          queryKey: ['categoryBusinesses', category.id],
        });
        refetchBusinesses();
      }
    }, [category?.id, queryClient, refetchBusinesses])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    setCurrentPage(1);
    await Promise.all([refetchCategory(), refetchBusinesses()]);
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    const totalPages = businessData?.pagination?.totalPages ?? 1;
    if (
      businessData &&
      currentPage < totalPages &&
      !businessesLoading
    ) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const handleBusinessPress = (business: Business) => {
    navigation.navigate('BusinessDetails', {
      businessId: business.id,
      businessSlug: business.slug,
    });
  };

  const handleSubcategoryPress = (subcategory: Category) => {
    navigation.push('CategoryDetails', {
      categoryId: subcategory.id,
      categorySlug: subcategory.slug,
    });
  };


  // Loading state
  if (categoryLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background" edges={['top']}>
        <StatusBar barStyle="light-content" backgroundColor="#1c4233" />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#1c4233" />
          <Text className="text-text-secondary mt-4">Loading category...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (categoryError || !category) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center px-4" edges={['top']}>
        <StatusBar barStyle="light-content" backgroundColor="#1c4233" />
        <Icon name="alert-circle" size={64} color="#ef4444" />
        <Text className="text-xl font-bold text-text mt-4 text-center">
          Category Not Found
        </Text>
        <Text className="text-sm text-text-secondary mt-2 text-center">
          The category you're looking for doesn't exist
        </Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="mt-6 bg-primary px-6 py-3 rounded-xl"
        >
          <Text className="text-white font-semibold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (hasSubcategories) {
    return (
      <SafeAreaView className="flex-1 bg-primary-50" edges={['top']}>
        <StatusBar barStyle="light-content" backgroundColor="#1c4233" />
        <View className="bg-primary px-4 py-4">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="flex-row items-center mb-3"
          >
            <Icon name="arrow-left" size={24} color="#ffffff" />
            <Text className="text-white ml-2 text-base">Back</Text>
          </TouchableOpacity>
          <Text className="text-white text-2xl font-bold mb-1">
            {category.name}
          </Text>
          <Text className="text-white/90 text-sm">
            Popular {category.name} in {selectedCity?.name || 'Saudi Arabia'}
          </Text>
        </View>
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        >
          <View className="px-4 pt-4">
            {category.subcategories.map((sub) => (
              <TouchableOpacity
                key={sub.id}
                onPress={() => handleSubcategoryPress(sub)}
                className="bg-white rounded-2xl p-4 mb-3 flex-row items-center justify-between"
                activeOpacity={0.7}
              >
                <View className="flex-row items-center flex-1">
                  {/* Icon */}
                  <View className="w-12 h-12 rounded-xl bg-gray-100 items-center justify-center mr-3">
                    {sub.icon ? (
                      <Image
                        source={{ uri: sub.icon }}
                        className="w-8 h-8"
                        resizeMode="contain"
                      />
                    ) : (
                      <Icon name="folder" size={24} color="#666666" />
                    )}
                  </View>
                  
                  {/* Content */}
                  <View className="flex-1">
                    <Text className="text-lg font-semibold text-text mb-1">
                      {sub.name}
                    </Text>
                    {sub.description && (
                      <Text className="text-sm text-text-secondary" numberOfLines={2}>
                        {sub.description}
                      </Text>
                    )}
                    {/* {sub._count?.businesses !== undefined && (
                      <Text className="text-xs text-primary mt-1">
                        {sub._count.businesses} {sub._count.businesses === 1 ? 'business' : 'businesses'}
                      </Text>
                    )} */}
                  </View>
                </View>
                <Icon name="chevron-right" size={24} color="#1c4233" />
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const totalResults = businessData?.pagination?.total ?? allBusinesses.length;

  return (
    <SafeAreaView className="flex-1 bg-primary-50" edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="#1c4233" />
      <View className="bg-primary px-4 py-4">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="flex-row items-center mb-3"
        >
          <Icon name="arrow-left" size={24} color="#ffffff" />
          <Text className="text-white ml-2 text-base">Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-2xl font-bold mb-1">
          {category.name}
        </Text>
        {/* <Text className="text-white/90 text-sm">
          {totalResults} listings in {selectedCity?.name || 'Saudi Arabia'}
        </Text> */}
      </View>

      {/* Search and Filters */}
      <View className="bg-white px-4 py-3 border-b border-gray-200">
        {/* Search Bar */}
        <View className="flex-row items-center mb-3 bg-gray-100 rounded-xl px-4 py-0">
          <Icon name="magnify" size={20} color="#666666" />
          <TextInput
            placeholder={`Search within ${category.name.toLowerCase()}`}
            placeholderTextColor="#999999"
            value={searchTerm}
            onChangeText={setSearchTerm}
            onSubmitEditing={handleSearchSubmit}
            className="flex-1 ml-2 text-base text-gray-800"
          />
          {filters.search ? (
            <TouchableOpacity onPress={handleClearSearch}>
              <Icon name="close-circle" size={18} color="#999999" />
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity onPress={handleSearchSubmit} className="ml-2">
            <Icon name="arrow-right" size={20} color="#1c4233" />
          </TouchableOpacity>
        </View>

        {/* Sort Dropdown */}
        <View className="flex-row items-center justify-between">
          <Menu
            visible={sortMenuVisible}
            onDismiss={() => setSortMenuVisible(false)}
            anchor={
              <TouchableOpacity
                onPress={() => setSortMenuVisible(true)}
                className="flex-row items-center bg-gray-100 px-4 py-2 rounded-lg"
              >
                <Icon name="sort" size={18} color="#666666" />
                <Text className="ml-2 text-gray-800">
                  {SORT_OPTIONS.find((opt) => opt.value === filters.sortBy)?.label || 'Sort'}
                </Text>
                <Icon name="chevron-down" size={18} color="#666666" />
              </TouchableOpacity>
            }
          >
            {SORT_OPTIONS.map((option) => (
              <Menu.Item
                key={option.value}
                onPress={() => {
                  updateFilters({ sortBy: option.value });
                  setSortMenuVisible(false);
                }}
                title={option.label}
                titleStyle={{
                  color: filters.sortBy === option.value ? '#1c4233' : '#666666',
                  fontWeight: filters.sortBy === option.value ? '600' : '400',
                }}
              />
            ))}
          </Menu>

          {filters.search && (
            <Text className="text-xs text-gray-500">
              Filtered by "{filters.search}"
            </Text>
          )}
        </View>
      </View>

      {/* Location Context Message */}
      {locationContext?.fallbackApplied && locationContext.applied && (
        <View className="mx-4 mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <Text className="text-sm text-blue-800">
            <Text className="font-semibold">Note:</Text> No businesses found in {locationContext.requested?.name || 'the selected location'}. 
            Showing results from <Text className="font-semibold">{locationContext.applied.name}</Text> ({locationContext.applied.type}).
          </Text>
        </View>
      )}

      {businessesLoading && currentPage === 1 ? (
        <BusinessListSkeleton count={5} horizontal={false} />
      ) : allBusinesses.length > 0 ? (
        <FlatList
          data={allBusinesses}
          renderItem={({ item }) => (
            <BusinessListCard business={item} onPress={handleBusinessPress} />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: 16 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          removeClippedSubviews={true}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={10}
          updateCellsBatchingPeriod={50}
          ListFooterComponent={
            businessesLoading && currentPage > 1 ? (
              <View className="py-4">
                <ActivityIndicator size="small" color="#1c4233" />
              </View>
            ) : null
          }
        />
      ) : (
        <View className="flex-1 items-center justify-center px-4">
          <Icon name="store-off-outline" size={64} color="#999999" />
          <Text className="text-lg text-text-secondary mt-4 text-center">
            No businesses found
          </Text>
          <Text className="text-sm text-text-secondary mt-2 text-center">
            Check back later for new listings
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
};

export default CategoryDetailsScreen;


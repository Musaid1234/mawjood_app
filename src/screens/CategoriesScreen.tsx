import React, { useState, useMemo, useCallback } from 'react';
import { View, FlatList, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useQuery } from '@tanstack/react-query';
import { categoryService, Category } from '../services/category.service';
import { CategoryCard } from '../components/common/CategoryCard';
import { CategorySkeleton } from '../components/skeletons/CategorySkeleton';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { RootStackParamList, RootTabParamList } from '../navigation/types';
import { Header } from '../components/common/Header';

type CategoriesScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<RootTabParamList, 'Categories'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const CategoriesScreen = () => {
  const navigation = useNavigation<CategoriesScreenNavigationProp>();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const limit = 20;

  React.useEffect(() => {
    setCurrentPage(1);
    setAllCategories([]);
  }, [searchQuery]);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['categories', 'all', currentPage, limit, searchQuery],
    queryFn: () => categoryService.fetchCategoriesWithPagination(
      currentPage, 
      limit, 
      searchQuery.trim() || undefined
    ),
  });

  // Accumulate categories when new page loads
  React.useEffect(() => {
    if (data?.categories) {
      if (currentPage === 1) {
        setAllCategories(data.categories);
      } else {
        setAllCategories((prev) => [...prev, ...data.categories]);
      }
    }
  }, [data, currentPage]);

  // Use categories directly from API (no client-side filtering needed)
  const filteredCategories = allCategories;

  const handleCategoryPress = useCallback((category: Category) => {
    navigation.navigate('CategoryDetails', {
      categoryId: category.id,
      categorySlug: category.slug,
    });
  }, [navigation]);

  const handleShowMore = useCallback(() => {
    if (data && currentPage < data.pagination.totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  }, [data, currentPage]);

  const hasMore = data ? currentPage < data.pagination.totalPages : false;
  const total = data?.pagination.total || 0;

  if (isLoading && currentPage === 1) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <Header
        showSearch
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => setSearchQuery('')}
        searchPlaceholder="Search Categories..."
        showUserAvatar={false}
        showLogo={false}
      />
        <CategorySkeleton variant="grid" count={16} />
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-4" edges={['top']}>
        <Header
          showSearch
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={() => setSearchQuery('')}
          searchPlaceholder="Search Categories..."
          showUserAvatar={false}
          showLogo={false}
        />
        <Icon name="alert-circle" size={48} color="#ef4444" />
        <Text className="text-lg font-semibold text-gray-800 mt-4 text-center">
          Failed to load categories
        </Text>
        <Text className="text-sm text-gray-600 mt-2 text-center">
          {error?.message || 'Something went wrong'}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <Header
        showSearch
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => setSearchQuery('')}
        searchPlaceholder="Search Categories..."
        showUserAvatar={false}
        showLogo={false}
      />

      {/* Categories Grid */}
      {filteredCategories.length > 0 ? (
        <FlatList
          data={filteredCategories}
          renderItem={({ item }) => (
            <CategoryCard
              category={item}
              onPress={handleCategoryPress}
              variant="compact-grid"
            />
          )}
          keyExtractor={(item) => item.id}
          numColumns={4}
          contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 16, paddingBottom: 20 }}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          showsVerticalScrollIndicator={false}
          onEndReached={handleShowMore}
          onEndReachedThreshold={0.5}
          removeClippedSubviews={true}
          initialNumToRender={16}
          maxToRenderPerBatch={16}
          windowSize={10}
          ListFooterComponent={
            hasMore ? (
              <View className="items-center mt-4 mb-4">
                <TouchableOpacity
                  onPress={handleShowMore}
                  disabled={isLoading}
                  className="bg-primary-500 px-6 py-3 rounded-xl flex-row items-center"
                >
                  {isLoading ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <>
                      <Text className="text-white font-semibold mr-2">Show More</Text>
                      <Icon name="chevron-down" size={20} color="#ffffff" />
                    </>
                  )}
                </TouchableOpacity>
              </View>
            ) : null
          }
        />
      ) : (
        <View className="flex-1 items-center justify-center px-4">
          <Icon name="folder-search-outline" size={64} color="#999999" />
          <Text className="text-lg text-gray-700 mt-4 text-center">
            {searchQuery ? 'No categories found' : 'No categories available'}
          </Text>
          {searchQuery && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              className="mt-4"
            >
              <Text className="text-primary-500 font-semibold">Clear search</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

export default CategoriesScreen;

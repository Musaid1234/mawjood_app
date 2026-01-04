import React from 'react';
import { View, FlatList, TouchableOpacity } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { SectionHeader } from '../common/SectionHeader';
import { CategoryCard } from '../common/CategoryCard';
import { CategorySkeleton } from '../skeletons/CategorySkeleton';
import { useQuery } from '@tanstack/react-query';
import { categoryService, Category } from '../../services/category.service';

interface CategoriesSectionProps {
  onCategoryPress: (category: Category) => void;
  onSeeAll: () => void;
  limit?: number;
  variant?: 'horizontal' | 'grid' | 'small-icons' | 'compact-grid';
  showHeader?: boolean;
}

export const CategoriesSection = ({
  onCategoryPress,
  onSeeAll,
  limit = 15, // Show 15 categories + "Show More" = 16 items total
  variant = 'compact-grid',
  showHeader = false,
}: CategoriesSectionProps) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['categories', limit],
    queryFn: () => categoryService.fetchCategories(1, limit + 5), // Fetch a few more to check if there are more
  });

  if (isLoading) {
    return <CategorySkeleton variant={variant === 'small-icons' ? 'horizontal' : variant === 'compact-grid' ? 'grid' : variant} count={limit + 1} />;
  }

  if (isError || !data || data.length === 0) {
    return null;
  }

  const categories = data.slice(0, limit); // Take only the first 15
  const hasMore = data.length > limit;

  // Compact grid variant - 4 columns like Justdial
  if (variant === 'compact-grid') {
    return (
      <View className="mb-4 mt-2 px-3">
        <View className="flex-row flex-wrap justify-between">
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onPress={onCategoryPress}
              variant="compact-grid"
            />
          ))}
          {/* Show More button - always show as 16th item */}
          <TouchableOpacity
            onPress={onSeeAll}
            className="items-center justify-center"
            style={{ width: '23%', marginBottom: 16 }}
          >
            <View className="w-14 h-14 rounded-full bg-primary items-center justify-center mb-1.5">
              <Icon name="chevron-down" size={24} color="#ffffff" />
            </View>
            <Text className="text-xs text-gray-700 text-center" numberOfLines={2}>
              Show More
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Small icons variant - horizontal scrollable list with many small icons
  if (variant === 'small-icons') {
    return (
      <View className="mb-4 mt-2">
        <FlatList
          data={categories}
          renderItem={({ item }) => (
            <CategoryCard 
              category={item} 
              onPress={onCategoryPress}
              variant="small-icon"
            />
          )}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 8 }}
        />
      </View>
    );
  }

  if (variant === 'grid') {
    return (
      <View className="mb-2 mt-4">
        {showHeader && (
          <SectionHeader 
            title="Categories" 
            subtitle="Browse by category"
            onSeeAll={onSeeAll} 
          />
        )}
        {/* 3 items per row - proper flex layout */}
        <View className="flex-row flex-wrap justify-start px-2">
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onPress={onCategoryPress}
              variant="grid"
            />
          ))}
        </View>
      </View>
    );
  }

  // Horizontal variant
  return (
    <View className="mb-2 mt-4">
      {showHeader && (
        <SectionHeader 
          title="Popular Categories" 
          onSeeAll={onSeeAll} 
        />
      )}
      <FlatList
        data={categories}
        renderItem={({ item }) => (
          <CategoryCard 
            category={item} 
            onPress={onCategoryPress}
            variant="horizontal"
          />
        )}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 8 }}
      />
    </View>
  );
};
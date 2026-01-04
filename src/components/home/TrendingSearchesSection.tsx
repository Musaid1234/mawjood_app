import React, { useEffect } from 'react';
import { View, FlatList, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Text } from '../common/Text';
import { SectionHeader } from '../common/SectionHeader';
import { useCategoryStore } from '../../store/categoryStore';
import { useCityStore } from '../../store/cityStore';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { Category } from '../../services/category.service';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface TrendingSearchesSectionProps {
  onSeeAll?: () => void;
}

export const TrendingSearchesSection = ({ onSeeAll }: TrendingSearchesSectionProps) => {
  const { categories, loading, error, fetchCategories } = useCategoryStore();
  const { selectedCity } = useCityStore();
  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    if (categories.length === 0 && !loading) {
      fetchCategories().catch((err) => {
        console.error('Failed to fetch categories in TrendingSearchesSection:', err);
      });
    }
  }, [categories.length, loading, fetchCategories]);

  // Get top 6 categories with businesses, sorted by business count
  // If _count is not available, just take first 6 categories
  const trendingCategories = React.useMemo(() => {
    if (!categories || categories.length === 0) return [];
    
    // Try to filter and sort by _count if available
    const categoriesWithCount = categories.filter((cat: any) => 
      cat._count?.businesses !== undefined
    );
    
    if (categoriesWithCount.length > 0) {
      return categoriesWithCount
        .filter((cat: any) => (cat._count?.businesses || 0) > 0)
        .sort((a: any, b: any) => (b._count?.businesses || 0) - (a._count?.businesses || 0))
        .slice(0, 6);
    }
    
    // Fallback: just return first 6 categories
    return categories.slice(0, 6);
  }, [categories]);

  const handleCategoryPress = (category: Category) => {
    navigation.navigate('CategoryDetails', {
      categoryId: category.id,
      categorySlug: category.slug,
    });
  };

  if (loading) {
    return (
      <View className="h-32 mx-4 my-4 bg-gray-200 rounded-xl items-center justify-center">
        <ActivityIndicator size="small" color="#1c4233" />
      </View>
    );
  }

  // Silently fail - don't show error UI, just don't render the section
  if (error) {
    console.error('Error loading trending searches:', error);
    return null;
  }

  if (trendingCategories.length === 0) {
    return null;
  }

  const renderCategoryCard = ({ item }: { item: any }) => {
    const categoryImage = item.image || item.icon;
    
    return (
      <TouchableOpacity
        onPress={() => handleCategoryPress(item)}
        className="bg-white rounded-lg border border-gray-200 overflow-hidden mr-3"
        style={{ width: 280 }}
      >
        <View className="flex-row h-24">
          {/* Image Side (Left) */}
          <View className="w-[110px] h-full bg-gray-100">
            {categoryImage ? (
              <Image
                source={{ uri: categoryImage }}
                className="w-full h-full"
                resizeMode="cover"
              />
            ) : (
              <View className="w-full h-full items-center justify-center bg-gray-50">
                <Text className="text-3xl text-gray-300 font-bold">
                  {item.name.charAt(0)}
                </Text>
              </View>
            )}
          </View>

          {/* Content Side (Right) */}
          <View className="flex-1 p-3 justify-center">
            <Text className="font-bold text-gray-900 text-[15px]" numberOfLines={1}>
              {item.name}
            </Text>
            <Text className="text-[#0076D7] text-[14px] font-medium mt-1">
              Explore →
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View className="my-2">
      <SectionHeader
        title="Trending Searches Near You"
        subtitle="Stay updated with the latest local trends."
        onSeeAll={onSeeAll}
      />

      <FlatList
        data={trendingCategories}
        renderItem={renderCategoryCard}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 4 }}
        snapToAlignment="start"
        decelerationRate="fast"
        snapToInterval={296}
      />
    </View>
  );
};


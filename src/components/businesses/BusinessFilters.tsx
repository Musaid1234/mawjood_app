import React from 'react';
import { View, TouchableOpacity, ScrollView } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Category } from '../../services/category.service';

const SORT_OPTIONS = [
  { label: 'Most Popular', value: 'popular' },
  { label: 'Rating: High to Low', value: 'rating_high' },
  { label: 'Rating: Low to High', value: 'rating_low' },
  { label: 'Newest', value: 'newest' },
  { label: 'Oldest', value: 'oldest' },
  { label: 'Verified First', value: 'verified' },
  { label: 'Not Verified First', value: 'not_verified' },
  { label: 'Alphabetical (A-Z)', value: 'name_asc' },
  { label: 'Alphabetical (Z-A)', value: 'name_desc' },
];

const RATING_OPTIONS = [
  { label: 'Any rating', value: '' },
  { label: '5 stars', value: '5' },
  { label: '4+ stars', value: '4' },
  { label: '3+ stars', value: '3' },
];

export interface BusinessFiltersState {
  categoryId: string;
  rating: string;
  sortBy: string;
}

interface BusinessFiltersProps {
  categories: Category[];
  filters: BusinessFiltersState;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onFilterChange: (key: keyof BusinessFiltersState, value: string) => void;
}

export const BusinessFilters: React.FC<BusinessFiltersProps> = ({
  categories,
  filters,
  isExpanded,
  onToggleExpand,
  onFilterChange,
}) => {
  return (
    <View className="mx-4 my-4 bg-white rounded-2xl shadow-sm">
      <TouchableOpacity
        onPress={onToggleExpand}
        activeOpacity={0.8}
        className="flex-row items-center justify-between px-4 py-3"
      >
        <Text className="text-gray-800 font-semibold">Filters</Text>
        <Icon name={isExpanded ? 'chevron-up' : 'chevron-down'} size={20} color="#1c4233" />
      </TouchableOpacity>

      {isExpanded && (
        <View className="px-4 pb-4">
          {/* Category Filter */}
          <View className="mb-4">
            <Text className="text-xs text-gray-500 mb-2">Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <TouchableOpacity
                onPress={() => onFilterChange('categoryId', '')}
                className={`px-4 py-2 rounded-full mr-2 border ${
                  !filters.categoryId ? 'bg-primary border-primary' : 'border-gray-300'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    !filters.categoryId ? 'text-white' : 'text-gray-700'
                  }`}
                >
                  All
                </Text>
              </TouchableOpacity>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  onPress={() => onFilterChange('categoryId', category.id)}
                  className={`px-4 py-2 rounded-full mr-2 border ${
                    filters.categoryId === category.id
                      ? 'bg-primary border-primary'
                      : 'border-gray-300'
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      filters.categoryId === category.id ? 'text-white' : 'text-gray-700'
                    }`}
                  >
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            {filters.categoryId && (
              <TouchableOpacity
                onPress={() => onFilterChange('categoryId', '')}
                className="mt-2"
              >
                <Text className="text-xs text-primary">Clear category</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Rating Filter */}
          <View className="mb-4">
            <Text className="text-xs text-gray-500 mb-2">Minimum Rating</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {RATING_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => onFilterChange('rating', option.value)}
                  className={`px-4 py-2 rounded-full mr-2 border ${
                    filters.rating === option.value
                      ? 'bg-primary border-primary'
                      : 'border-gray-300'
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      filters.rating === option.value ? 'text-white' : 'text-gray-700'
                    }`}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Sort Filter */}
          <View>
            <Text className="text-xs text-gray-500 mb-2">Sort by</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {SORT_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => onFilterChange('sortBy', option.value)}
                  className={`px-4 py-2 rounded-full mr-2 border ${
                    filters.sortBy === option.value
                      ? 'bg-primary border-primary'
                      : 'border-gray-300'
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      filters.sortBy === option.value ? 'text-white' : 'text-gray-700'
                    }`}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );
};


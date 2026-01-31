import React, { useCallback } from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import { Text } from '../common/Text';
import { Category } from '../../services/category.service';

interface CategoryCardProps {
  category: Category;
  onPress: (category: Category) => void;
  variant?: 'horizontal' | 'grid' | 'small-icon' | 'compact-grid';
}

const CategoryCardComponent = ({ 
  category, 
  onPress,
  variant = 'horizontal' 
}: CategoryCardProps) => {
  const handlePress = useCallback(() => {
    onPress(category);
  }, [category, onPress]);

  // Compact grid variant - 4 columns like Justdial image
  if (variant === 'compact-grid') {
    return (
      <TouchableOpacity
        onPress={handlePress}
        className="items-center"
        style={{ 
          width: '23%',  // 4 items per row (100% / 4 = 25%, but with spacing we use 23%)
          marginBottom: 16,
        }}
      >
        <View className="w-14 h-14 rounded-full bg-gray-50 items-center justify-center mb-1.5">
          {category.icon ? (
            <Image
              source={{ uri: category.icon }}
              style={{ width: 32, height: 32 }}
              resizeMode="contain"
            />
          ) : (
            <Text className="text-xl">📁</Text>
          )}
        </View>
        <Text
          className="text-xs text-gray-700 text-center"
          numberOfLines={2}
          style={{ fontSize: 11, lineHeight: 14 }}
        >
          {category.name}
        </Text>
      </TouchableOpacity>
    );
  }

  // Small icon variant - compact design for horizontal scrolling
  if (variant === 'small-icon') {
    return (
      <TouchableOpacity
        onPress={handlePress}
        className="items-center mx-2"
        style={{ width: 70 }}
      >
        <View className="w-14 h-14 rounded-full bg-gray-50 items-center justify-center mb-1.5 border border-gray-200">
          {category.icon ? (
            <Image
              source={{ uri: category.icon }}
              style={{ width: 28, height: 28 }}
              resizeMode="contain"
            />
          ) : (
            <Text className="text-lg">📁</Text>
          )}
        </View>
        <Text
          className="text-xs text-gray-700 text-center"
          numberOfLines={2}
          style={{ fontSize: 11, lineHeight: 14 }}
        >
          {category.name}
        </Text>
      </TouchableOpacity>
    );
  }

  if (variant === 'grid') {
    return (
      <TouchableOpacity
        onPress={handlePress}
        className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
        style={{ 
          width: '31%',  // Smaller width for 3 per row
          marginBottom: 12,
          marginHorizontal: '1%'  // Small margin between cards
        }}
      >
        {/* Icon Container */}
        <View className="w-16 h-16 rounded-full bg-gray-100 items-center justify-center mb-3 self-center">
          {category.icon ? (
            <Image
              source={{ uri: category.icon }}
              className="w-8 h-8"
              resizeMode="contain"
            />
          ) : (
            <Text className="text-2xl">📁</Text>
          )}
        </View>

        {/* Category Name */}
        <Text
          className="text-sm font-semibold text-gray-800 text-center"
          numberOfLines={2}
        >
          {category.name}
        </Text>
      </TouchableOpacity>
    );
  }

  // Horizontal variant (original)
  return (
    <TouchableOpacity
      onPress={() => onPress(category)}
      className="items-center w-20 mx-2"  
    >
      <View className="w-16 h-16 rounded-xl bg-background-card items-center justify-center mb-2 border border-border shadow-sm">
        {category.icon ? (
          <Image
            source={{ uri: category.icon }}
            className="w-10 h-10"
            resizeMode="contain"
          />
        ) : (
          <Text className="text-2xl">📁</Text>
        )}
      </View>

      <Text
        className="text-xs font-semibold text-text text-center"
        numberOfLines={2}
      >
        {category.name}
      </Text>
    </TouchableOpacity>
  );
};

export const CategoryCard = React.memo(CategoryCardComponent);
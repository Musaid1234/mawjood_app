import React, { useCallback, useMemo } from 'react';
import { View, TouchableOpacity, Image, ViewStyle, DimensionValue } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Blog } from '../../services/blog.service';

interface BlogCardProps {
  blog: Blog;
  onPress: (blog: Blog) => void;
  width?: DimensionValue; // Optional width prop - supports number (pixels) or string (percentage like '100%')
}

const BlogCardComponent = ({ blog, onPress, width }: BlogCardProps) => {
  const formatDate = useCallback((dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }, []);

  // Get first category or default
  const categoryName = useMemo(() => {
    return blog.categories && blog.categories.length > 0 
      ? blog.categories[0].name 
      : 'Article';
  }, [blog.categories]);

  const formattedDate = useMemo(() => formatDate(blog.createdAt), [blog.createdAt, formatDate]);

  const handlePress = useCallback(() => {
    onPress(blog);
  }, [blog, onPress]);

  // Handle width prop: supports both number (pixels) and string (percentage like '100%')
  // If width is provided, use it; otherwise use flex: 1 for full width in vertical lists
  const cardStyle: ViewStyle = {
    height: 320,
  };
  
  if (width !== undefined) {
    // If width is provided (number or string percentage), use it
    cardStyle.width = width;
  } else {
    // If no width provided, use flex: 1 to fill parent width
    cardStyle.flex = 1;
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      className="bg-background-card rounded-2xl border-2 border-black/10 shadow-md overflow-hidden"
      style={cardStyle} // Fixed height, configurable width
    >
      {/* Blog Image */}
      <Image
        source={{ uri: blog.image || 'https://www.bloomonlinewellness.com/wp-content/uploads/2022/09/placeholder.png' }}
        className="w-full h-48"
        resizeMode="cover"
      />

      {/* Content - Fixed height container */}
      <View className="p-4 flex-1 justify-between" style={{ height: 120 }}>
        <View className="flex-1">
          {/* Category Badge */}
          <View className="mb-2">
            <Text className="text-xs font-semibold text-primary uppercase">
              {categoryName}
            </Text>
          </View>

          {/* Title - Fixed height with 2 lines max */}
          <View style={{ height: 48, marginBottom: 8 }}>
            <Text className="text-base font-bold text-text" numberOfLines={2} style={{ lineHeight: 24 }}>
              {blog.title}
            </Text>
          </View>

          {/* Date */}
          <Text className="text-xs text-text-secondary mb-3">
            {formattedDate}
          </Text>
        </View>

        {/* Read More Button - Full width at bottom */}
        <TouchableOpacity
          onPress={handlePress}
          className="flex-row items-center justify-center bg-gray-50 border border-gray-200 rounded-lg py-2.5 mt-2"
          activeOpacity={0.7}
        >
          <Text className="text-primary text-sm font-semibold mr-2">Read More</Text>
          <Icon name="arrow-right" size={16} color="#1c4233" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

export const BlogCard = React.memo(BlogCardComponent);

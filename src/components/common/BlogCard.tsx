import React from 'react';
import { View, TouchableOpacity, Image, ViewStyle, DimensionValue } from 'react-native';
import { Text } from '../common/Text';
import { Blog } from '../../services/blog.service';

interface BlogCardProps {
  blog: Blog;
  onPress: (blog: Blog) => void;
  width?: DimensionValue; // Optional width prop - supports number (pixels) or string (percentage like '100%')
}

export const BlogCard = ({ blog, onPress, width }: BlogCardProps) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Get first category or default
  const categoryName = blog.categories && blog.categories.length > 0 
    ? blog.categories[0].name 
    : 'Article';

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
      onPress={() => onPress(blog)}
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
        <Text className="text-xs text-text-secondary">
          {formatDate(blog.createdAt)}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

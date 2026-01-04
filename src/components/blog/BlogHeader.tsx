import React from 'react';
import { View, Image, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Blog } from '../../services/blog.service';
import { format } from 'date-fns';

interface BlogHeaderProps {
  blog: Blog;
  onCategoryPress?: (categorySlug: string) => void;
}

export const BlogHeader: React.FC<BlogHeaderProps> = ({ blog, onCategoryPress }) => {
  const featuredImage = blog.image;

  return (
    <View className="bg-white">
      {/* Title */}
      <View className="px-4 pt-14 pb-4">
        <Text className="text-2xl font-bold text-gray-900 text-center mb-4">
          {blog.title}
        </Text>

        {/* Categories */}
        {blog.categories && blog.categories.length > 0 && (
          <View className="flex-row flex-wrap justify-center gap-2 mb-4">
            {blog.categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                onPress={() => onCategoryPress?.(category.slug)}
                className="px-4 py-1.5 rounded-full bg-primary/10"
              >
                <Text className="text-sm font-medium text-primary">
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Published Date */}
        <Text className="text-sm text-gray-500 text-center">
          Published {format(new Date(blog.createdAt), 'dd MMM yyyy')}
        </Text>
      </View>

      {/* Featured Image */}
      {featuredImage && (
        <View className="w-full h-64 mb-4">
          <Image
            source={{ uri: featuredImage }}
            className="w-full h-full"
            resizeMode="cover"
          />
        </View>
      )}
    </View>
  );
};


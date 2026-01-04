import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Blog } from '../../../services/blog.service';
import { format } from 'date-fns';

interface BlogCardProps {
  blog: Blog;
  onEdit: (blog: Blog) => void;
  onDelete: (blogId: string) => void;
}

export default function BlogCard({ blog, onEdit, onDelete }: BlogCardProps) {
  const rawStatus = (blog as any).status as 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | undefined;
  const fallbackStatus: 'DRAFT' | 'PUBLISHED' = blog.published ? 'PUBLISHED' : 'DRAFT';
  const status = rawStatus || fallbackStatus;

  const getStatusColor = () => {
    if (status === 'PUBLISHED') return '#10b981';
    if (status === 'SCHEDULED') return '#f59e0b';
    return '#6b7280';
  };

  const getStatusLabel = () => {
    if (status === 'PUBLISHED') return 'Published';
    if (status === 'SCHEDULED') return 'Scheduled';
    return 'Draft';
  };

  const categories = blog.categories || [];
  const authorName = `${blog.author.firstName} ${blog.author.lastName}`;

  let publishedAt = (blog as any).publishedAt;
  if (!publishedAt && status === 'PUBLISHED') {
    if (blog.scheduledAt) {
      publishedAt = blog.scheduledAt;
    } else {
      publishedAt = blog.createdAt;
    }
  }

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-3">
      <View className="flex-row gap-3">
        {/* Image */}
        <View className="w-20 h-20 rounded-lg overflow-hidden bg-gray-200">
          {blog.image ? (
            <Image source={{ uri: blog.image }} className="w-full h-full" resizeMode="cover" />
          ) : (
            <View className="w-full h-full items-center justify-center">
              <Icon name="image-off" size={24} color="#9ca3af" />
            </View>
          )}
        </View>

        {/* Content */}
        <View className="flex-1">
          <View className="flex-row items-start justify-between mb-1">
            <View className="flex-1">
              <Text className="font-semibold text-gray-900 text-base" numberOfLines={2}>
                {blog.title}
              </Text>
              <Text className="text-xs text-gray-500 mt-1">/{blog.slug}</Text>
            </View>
            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => onEdit(blog)}
                className="border border-gray-200 rounded-lg px-3 py-2"
              >
                <Icon name="pencil" size={16} color="#1c4233" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => onDelete(blog.id)}
                className="border border-red-200 rounded-lg px-3 py-2"
              >
                <Icon name="delete" size={16} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Author and Categories */}
          <View className="flex-row items-center gap-3 mb-2 flex-wrap">
            <View className="flex-row items-center gap-1">
              <Icon name="account" size={12} color="#6b7280" />
              <Text className="text-xs text-gray-600">{authorName}</Text>
            </View>
            {categories.length > 0 && (
              <View className="flex-row items-center gap-1 flex-wrap">
                <Icon name="tag" size={12} color="#6b7280" />
                <Text className="text-xs text-gray-600" numberOfLines={1}>
                  {categories.slice(0, 2).map((c) => c.name).join(', ')}
                  {categories.length > 2 && ` +${categories.length - 2}`}
                </Text>
              </View>
            )}
          </View>

          {/* Status and Dates */}
          <View className="flex-row items-center gap-3 flex-wrap">
            <View
              className="px-2 py-1 rounded"
              style={{ backgroundColor: `${getStatusColor()}20` }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: getStatusColor() }}
              >
                {getStatusLabel()}
              </Text>
            </View>
            {publishedAt && (
              <View className="flex-row items-center gap-1">
                <Icon name="calendar-check" size={12} color="#9ca3af" />
                <Text className="text-xs text-gray-500">
                  {format(new Date(publishedAt), 'MMM dd, yyyy')}
                </Text>
              </View>
            )}
            <View className="flex-row items-center gap-1">
              <Icon name="calendar-outline" size={12} color="#9ca3af" />
              <Text className="text-xs text-gray-500">
                {format(new Date(blog.createdAt), 'MMM dd, yyyy')}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}


import React from 'react';
import { View } from 'react-native';
import { Text } from '../../common/Text';

interface BlogStatsCardsProps {
  totalBlogs: number;
  published: number;
  drafts: number;
}

export default function BlogStatsCards({ totalBlogs, published, drafts }: BlogStatsCardsProps) {
  return (
    <View className="flex-row gap-3 mb-4">
      <View className="flex-1 bg-[#1c4233] rounded-lg p-4">
        <Text className="text-sm text-white opacity-90">Total Blogs</Text>
        <Text className="text-3xl font-bold text-white mt-1">{totalBlogs}</Text>
      </View>
      <View className="flex-1 bg-[#245240] rounded-lg p-4">
        <Text className="text-sm text-white opacity-90">Published</Text>
        <Text className="text-3xl font-bold text-white mt-1">{published}</Text>
      </View>
      <View className="flex-1 bg-[#2d624d] rounded-lg p-4">
        <Text className="text-sm text-white opacity-90">Drafts</Text>
        <Text className="text-3xl font-bold text-white mt-1">{drafts}</Text>
      </View>
    </View>
  );
}


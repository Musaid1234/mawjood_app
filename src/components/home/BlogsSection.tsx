import React from 'react';
import { View, FlatList } from 'react-native';
import { SectionHeader } from '../common/SectionHeader';
import { BlogCard } from '../common/BlogCard';
import { BlogListSkeleton } from '../skeletons/CategorySkeleton';
import { useQuery } from '@tanstack/react-query';
import { blogService, Blog } from '../../services/blog.service';

interface BlogsSectionProps {
  onBlogPress: (blog: Blog) => void;
  onSeeAll: () => void;
}

export const BlogsSection = ({ onBlogPress, onSeeAll }: BlogsSectionProps) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['homeBlogs'],
    queryFn: () => blogService.getBlogs(3, 1),
  });

  if (isLoading) {
    return <BlogListSkeleton count={2} />;
  }

  if (isError || !data || data.length === 0) {
    return null;
  }

  const blogs = data;

  return (
    <View className="mb-6">
      <SectionHeader 
        title="Latest Articles" 
        subtitle="Tips, guides & insights"
        onSeeAll={onSeeAll} 
      />
      <FlatList
        data={blogs}
        renderItem={({ item }) => (
          <View style={{ marginRight: 16 }}>
            <BlogCard blog={item} onPress={onBlogPress} width={280} />
          </View>
        )}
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
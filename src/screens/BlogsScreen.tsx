import React, { useState, useMemo, useCallback } from 'react';
import { View, FlatList, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useQuery } from '@tanstack/react-query';
import { blogService, Blog } from '../services/blog.service';
import { BlogCard } from '../components/common/BlogCard';
import { BlogListSkeleton } from '../components/skeletons/CategorySkeleton';
import { Header } from '../components/common/Header';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

const BlogsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [allBlogs, setAllBlogs] = useState<Blog[]>([]);
  const limit = 20;

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['blogs', 'all', currentPage, limit],
    queryFn: () => blogService.getBlogsWithPagination(limit, currentPage),
  });

  // Accumulate blogs when new page loads
  React.useEffect(() => {
    if (data?.blogs) {
      if (currentPage === 1) {
        setAllBlogs(data.blogs);
      } else {
        setAllBlogs((prev) => [...prev, ...data.blogs]);
      }
    }
  }, [data, currentPage]);

  // Filter blogs based on search
  const filteredBlogs = useMemo(() => {
    if (!searchQuery.trim()) {
      return allBlogs;
    }
    return allBlogs.filter((blog) =>
      blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      blog.content.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [allBlogs, searchQuery]);

  const handleBlogPress = useCallback((blog: Blog) => {
    navigation.navigate('BlogDetails', {
      blogId: blog.id,
      blogSlug: blog.slug,
    });
  }, [navigation]);

  const handleShowMore = useCallback(() => {
    if (data && currentPage < data.pagination.totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  }, [data, currentPage]);

  const hasMore = data ? currentPage < data.pagination.totalPages : false;
  const total = data?.pagination.total || 0;

  if (isLoading && currentPage === 1) {
    return (
      <View className="flex-1 bg-primary-50">
        <Header
          title="Blogs & Articles"
          subtitle="Stay updated with the latest news and tips"
          showSearch={false}
          showLogo={false}
        />
        <BlogListSkeleton count={5} />
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 bg-primary-50 items-center justify-center px-4">
        <Icon name="alert-circle" size={48} color="#ef4444" />
        <Text className="text-lg font-semibold text-text mt-4 text-center">
          Failed to load blogs
        </Text>
        <Text className="text-sm text-text-secondary mt-2 text-center">
          {error?.message || 'Something went wrong'}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <Header
        title="Blogs & Articles"
        subtitle={`Stay updated with the latest news and tips (${total} total)`}
        showSearch
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => setSearchQuery('')}
        searchPlaceholder="Search blogs..."
        showLogo={false}
        sticky={false}
      />

      {/* Blogs List */}
      {filteredBlogs.length > 0 ? (
        <FlatList
          data={filteredBlogs}
          renderItem={({ item }) => (
            <View className="mb-4 px-4" style={{ width: '100%' }}>
              <BlogCard
                blog={item}
                onPress={handleBlogPress}
                width='100%'
              />
            </View>
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: 16, paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
          onEndReached={!searchQuery ? handleShowMore : undefined}
          onEndReachedThreshold={0.5}
          removeClippedSubviews={true}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={10}
          ListFooterComponent={
            hasMore && !searchQuery ? (
              <View className="items-center mt-2 mb-4">
                <TouchableOpacity
                  onPress={handleShowMore}
                  disabled={isLoading}
                  className="bg-primary px-6 py-3 rounded-xl flex-row items-center"
                >
                  {isLoading ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <>
                      <Text className="text-white font-semibold mr-2">Show More</Text>
                      <Icon name="chevron-down" size={20} color="#ffffff" />
                    </>
                  )}
                </TouchableOpacity>
              </View>
            ) : null
          }
        />
      ) : (
        <View className="flex-1 items-center justify-center px-4">
          <Icon name="book-open-outline" size={64} color="#999999" />
          <Text className="text-lg text-text-secondary mt-4 text-center">
            {searchQuery ? 'No blogs found' : 'No blogs available'}
          </Text>
          {searchQuery && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              className="mt-4"
            >
              <Text className="text-primary font-semibold">Clear search</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

export default BlogsScreen;

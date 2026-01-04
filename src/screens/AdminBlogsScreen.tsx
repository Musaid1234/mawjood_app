import React, { useState, useMemo, useCallback } from 'react';
import { View, ScrollView, RefreshControl, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../components/common/Text';
import Toast from 'react-native-toast-message';
import { blogService, Blog, BlogCategory } from '../services/blog.service';
import BlogStatsCards from '../components/admin/blogs/BlogStatsCards';
import BlogCard from '../components/admin/blogs/BlogCard';
import BlogFilters from '../components/admin/blogs/BlogFilters';

export default function AdminBlogsScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const limit = 10;

  // Fetch blogs
  const {
    data: blogsResponse,
    isLoading: blogsLoading,
    isRefetching: blogsRefetching,
    refetch: refetchBlogs,
  } = useQuery({
    queryKey: ['adminBlogs', searchInput, currentPage],
    queryFn: () => blogService.getAllBlogsAdmin({
      page: currentPage,
      limit,
      search: searchInput || undefined,
    }),
    placeholderData: (previousData) => previousData,
  });

  const blogs = blogsResponse?.data?.blogs || [];
  const pagination = blogsResponse?.data?.pagination;

  // Fetch categories
  const { data: categories = [] } = useQuery({
    queryKey: ['blogCategories'],
    queryFn: () => blogService.getCategories(),
  });

  // Filter blogs client-side (status, date, category)
  const filteredBlogs = useMemo(() => {
    let filtered = [...blogs];

    if (statusFilter !== 'all') {
      filtered = filtered.filter((blog) => {
        const rawStatus = (blog as any).status as 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | undefined;
        const fallbackStatus: 'DRAFT' | 'PUBLISHED' = blog.published ? 'PUBLISHED' : 'DRAFT';
        const blogStatus = rawStatus || fallbackStatus;
        return blogStatus === statusFilter;
      });
    }

    if (dateFilter !== 'all') {
      const now = new Date();
      filtered = filtered.filter((blog) => {
        const blogDate = new Date(blog.createdAt);
        switch (dateFilter) {
          case 'today':
            return blogDate.toDateString() === now.toDateString();
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return blogDate >= weekAgo;
          case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            return blogDate >= monthAgo;
          default:
            return true;
        }
      });
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter((blog) => {
        return blog.categories?.some((cat) => cat.id === categoryFilter);
      });
    }

    return filtered;
  }, [blogs, statusFilter, dateFilter, categoryFilter]);

  // Calculate stats
  const stats = useMemo(() => {
    const total = blogs.length;
    const published = blogs.filter((b) => {
      const rawStatus = (b as any).status as 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | undefined;
      return rawStatus === 'PUBLISHED' || (b.published && !rawStatus);
    }).length;
    const drafts = total - published;
    return { total, published, drafts };
  }, [blogs]);

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (blogId: string) => blogService.deleteBlog(blogId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminBlogs'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'Blog deleted successfully' });
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to delete blog' });
    },
  });

  const handleEdit = (blog: Blog) => {
    (navigation as any).navigate('AdminBlogEdit', { blogId: blog.id });
  };

  const handleDelete = (blogId: string) => {
    Alert.alert('Delete Blog', 'Are you sure you want to delete this blog? This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteMutation.mutate(blogId) },
    ]);
  };

  const onRefresh = useCallback(async () => {
    await refetchBlogs();
  }, [refetchBlogs]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchInput, statusFilter, dateFilter, categoryFilter]);

  if (blogsLoading && blogs.length === 0) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-primary-50">
        <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
        <View className="absolute top-4 left-4 z-10">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="bg-white rounded-full p-2 shadow-md"
          >
            <Icon name="arrow-left" size={24} color="#1c4233" />
          </TouchableOpacity>
        </View>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#1c4233" />
          <Text className="text-gray-600 mt-4">Loading blogs...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-primary-50">
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
      {/* Back Button */}
      <View className="absolute top-4 left-4 z-10">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="bg-white rounded-full p-2 shadow-md"
        >
          <Icon name="arrow-left" size={24} color="#1c4233" />
        </TouchableOpacity>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={<RefreshControl refreshing={blogsRefetching} onRefresh={onRefresh} colors={['#1c4233']} />}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="px-4 pt-6 pb-4">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-1">
              <Text className="text-2xl font-bold text-gray-900 mb-1">Blogs Management</Text>
              <Text className="text-sm text-gray-600">
                Manage all blog posts and articles
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => (navigation as any).navigate('AdminBlogAdd')}
              className="bg-[#1c4233] rounded-lg px-4 py-2"
            >
              <Icon name="plus" size={20} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Cards */}
        {/* <View className="px-4 pb-4">
          <BlogStatsCards totalBlogs={stats.total} published={stats.published} drafts={stats.drafts} />
        </View> */}

        {/* Filters */}
        <View className="px-4 pb-4">
          <BlogFilters
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            dateFilter={dateFilter}
            onDateFilterChange={setDateFilter}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={setCategoryFilter}
            categories={categories}
          />
        </View>

        {/* Blogs List */}
        {blogsLoading ? (
          <View className="flex-1 items-center justify-center py-12">
            <ActivityIndicator size="large" color="#1c4233" />
          </View>
        ) : filteredBlogs.length > 0 ? (
          <View className="px-4">
            {filteredBlogs.map((blog) => (
              <BlogCard
                key={blog.id}
                blog={blog}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </View>
        ) : (
          <View className="flex-1 items-center justify-center px-4 py-12">
            <Icon name="book-off-outline" size={64} color="#d1d5db" />
            <Text className="text-xl font-bold text-gray-900 mt-4 text-center">
              No Blogs Found
            </Text>
            <Text className="text-sm text-gray-600 mt-2 text-center">
              Try adjusting your search or filter criteria.
            </Text>
          </View>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <View className="px-4 py-4 flex-row items-center justify-between">
            <Text className="text-sm text-gray-600">
              Page {pagination.page} of {pagination.totalPages}
            </Text>
            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={pagination.page === 1 || blogsLoading}
                className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
              >
                <Text className="text-sm font-medium text-gray-700">Previous</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                disabled={pagination.page >= pagination.totalPages || blogsLoading}
                className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
              >
                <Text className="text-sm font-medium text-gray-700">Next</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}


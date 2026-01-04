import React from 'react';
import { View, ScrollView, StatusBar, TouchableOpacity } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { RootStackParamList } from '../navigation/types';
import { blogService, Blog } from '../services/blog.service';
import { BlogHeader } from '../components/blog/BlogHeader';
import { BlogContent } from '../components/blog/BlogContent';
import { BlogShareSection } from '../components/blog/BlogShareSection';

type BlogDetailRouteProp = RouteProp<RootStackParamList, 'BlogDetails'>;
type BlogDetailNavigationProp = NativeStackNavigationProp<RootStackParamList, 'BlogDetails'>;

const BlogDetailScreen = () => {
  const route = useRoute<BlogDetailRouteProp>();
  const navigation = useNavigation<BlogDetailNavigationProp>();
  const { blogSlug } = route.params;

  const {
    data: blog,
    isLoading,
    isError,
    error,
  } = useQuery<Blog, Error>({
    queryKey: ['blog', blogSlug],
    queryFn: () => blogService.getBlogBySlug(blogSlug),
    enabled: !!blogSlug,
  });

  const handleCategoryPress = (categorySlug: string) => {
    // TODO: Navigate to category page when implemented
    console.log('Category pressed:', categorySlug);
  };

  // Loading state
  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top']}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <View className="flex-1 items-center justify-center px-4">
          <ActivityIndicator size="large" color="#1c4233" />
          <Text className="text-text-secondary mt-4">Loading blog...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (isError || !blog) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-4" edges={['top']}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <Icon name="alert-circle" size={64} color="#ef4444" />
        <Text className="text-xl font-bold text-text mt-4 text-center">
          Blog Not Found
        </Text>
        <Text className="text-sm text-text-secondary mt-2 text-center">
          The blog post you're looking for doesn't exist
        </Text>
      </SafeAreaView>
    );
  }

  // Check if blog is published (handle draft/scheduled posts)
  const now = new Date();
  const anyBlog: any = blog as any;
  const meta =
    anyBlog.tags && typeof anyBlog.tags === 'object' && !Array.isArray(anyBlog.tags)
      ? anyBlog.tags
      : {};
  const rawStatus = (anyBlog.status as 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | undefined) ??
    (blog.published ? 'PUBLISHED' : 'DRAFT');
  let status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' = 'DRAFT';
  if (typeof meta.status === 'string') {
    const upper = (meta.status as string).toUpperCase();
    if (upper === 'DRAFT' || upper === 'PUBLISHED' || upper === 'SCHEDULED') {
      status = upper;
    } else {
      status = rawStatus || 'DRAFT';
    }
  } else {
    status = rawStatus || 'DRAFT';
  }

  // Hide draft posts
  if (status === 'DRAFT') {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-4" edges={['top']}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <Icon name="alert-circle" size={64} color="#ef4444" />
        <Text className="text-xl font-bold text-text mt-4 text-center">
          Blog Not Found
        </Text>
        <Text className="text-sm text-text-secondary mt-2 text-center">
          The blog post you're looking for doesn't exist
        </Text>
      </SafeAreaView>
    );
  }

  // Hide scheduled posts that are in the future
  if (status === 'SCHEDULED') {
    const schedStr: string | undefined =
      (anyBlog.scheduledAt as string) ?? (meta.scheduledAt as string | undefined);
    if (!schedStr) {
      return (
        <SafeAreaView className="flex-1 bg-white items-center justify-center px-4" edges={['top']}>
          <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
          <Icon name="alert-circle" size={64} color="#ef4444" />
          <Text className="text-xl font-bold text-text mt-4 text-center">
            Blog Not Found
          </Text>
          <Text className="text-sm text-text-secondary mt-2 text-center">
            The blog post you're looking for doesn't exist
          </Text>
        </SafeAreaView>
      );
    }
    const schedDate = new Date(schedStr);
    if (isNaN(schedDate.getTime()) || schedDate > now) {
      return (
        <SafeAreaView className="flex-1 bg-white items-center justify-center px-4" edges={['top']}>
          <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
          <Icon name="alert-circle" size={64} color="#ef4444" />
          <Text className="text-xl font-bold text-text mt-4 text-center">
            Blog Not Found
          </Text>
          <Text className="text-sm text-text-secondary mt-2 text-center">
            The blog post you're looking for doesn't exist
          </Text>
        </SafeAreaView>
      );
    }
  }

  return (
    <View className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      {/* Back Button */}
      <SafeAreaView edges={['top']} className="absolute top-0 left-0 right-0 z-10">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="absolute top-4 left-4 bg-black/60 rounded-full p-2"
          style={{ elevation: 5 }}
        >
          <Icon name="arrow-left" size={24} color="#ffffff" />
        </TouchableOpacity>
      </SafeAreaView>
      
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {/* Header */}
        <BlogHeader blog={blog} onCategoryPress={handleCategoryPress} />

        {/* Content */}
        <View className="bg-white" style={{ minHeight: 400 }}>
          <BlogContent content={blog.content} />
        </View>

        {/* Share Section */}
        <BlogShareSection title={blog.title} slug={blog.slug} />
      </ScrollView>
    </View>
  );
};

export default BlogDetailScreen;


import React, { useState } from 'react';
import { View, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { TouchableOpacity, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../components/common/Text';
import Toast from 'react-native-toast-message';
import { blogService } from '../services/blog.service';
import BlogForm from '../components/admin/blogs/BlogForm';

export default function AdminBlogEditScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const blogId = (route.params as any)?.blogId;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: blog, isLoading } = useQuery({
    queryKey: ['blog', blogId],
    queryFn: () => blogService.getBlogById(blogId),
    enabled: !!blogId,
  });

  const updateMutation = useMutation({
    mutationFn: (formData: FormData) => blogService.updateBlog(blogId, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminBlogs'] });
      queryClient.invalidateQueries({ queryKey: ['blog', blogId] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'Blog updated successfully' });
      navigation.goBack();
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to update blog' });
    },
  });

  const handleSubmit = async (formData: FormData) => {
    try {
      setIsSubmitting(true);
      await updateMutation.mutateAsync(formData);
    } catch (error: any) {
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-primary-50">
        <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#1c4233" />
          <Text className="text-gray-600 mt-4">Loading blog...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!blog) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-primary-50">
        <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
        <View className="flex-1 items-center justify-center px-4">
          <Icon name="alert-circle" size={48} color="#d1d5db" />
          <Text className="text-xl font-bold text-gray-900 mt-4 text-center">
            Blog Not Found
          </Text>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="mt-4 bg-[#1c4233] rounded-lg px-4 py-2"
          >
            <Text className="text-white font-medium">Go Back</Text>
          </TouchableOpacity>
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

      {/* Header */}
      <View className="px-4 pt-6 pb-4">
        <Text className="text-2xl font-bold text-gray-900 mb-1">Edit Blog</Text>
        <Text className="text-sm text-gray-600">
          Update the blog post details below
        </Text>
      </View>

      {/* Form */}
      <BlogForm blog={blog} onSubmit={handleSubmit} isSubmitting={isSubmitting} onCancel={() => navigation.goBack()} />
    </SafeAreaView>
  );
}


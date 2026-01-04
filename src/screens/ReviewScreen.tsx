import React, { useState, useMemo } from 'react';
import { View, FlatList, TouchableOpacity, RefreshControl, Alert, StatusBar } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { reviewService, Review } from '../services/review.service';
import { ReviewCard } from '../components/dashboard/ReviewCard';
import { ReviewSkeleton } from '../components/skeletons/ReviewSkeleton';
import Toast from 'react-native-toast-message';

const ReviewScreen = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const {
    data: reviews,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery<Review[]>({
    queryKey: ['my-reviews'],
    queryFn: () => reviewService.getMyReviews(),
  });

  const deleteMutation = useMutation({
    mutationFn: (reviewId: string) => reviewService.deleteReview(reviewId),
    onMutate: (reviewId) => {
      setDeletingId(reviewId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-reviews'] });
      setDeletingId(null);
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Delete request submitted successfully. Admin will review your request.',
      });
    },
    onError: (error: any) => {
      console.error('Failed to request review deletion:', error);
      setDeletingId(null);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.response?.data?.message || 'Failed to request review deletion. Please try again.',
      });
    },
  });

  const handleDelete = (reviewId: string) => {
    Alert.alert(
      'Request Delete Review',
      'Are you sure you want to request deletion of this review?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Request Delete',
          style: 'default',
          onPress: () => deleteMutation.mutate(reviewId),
        },
      ]
    );
  };

  // Loading state
  if (isLoading) {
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
        <View className="flex-1 pt-6">
          <ReviewSkeleton count={5} />
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (error) {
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
        <View className="flex-1 items-center justify-center px-4 pt-6">
          <Icon name="alert-circle" size={64} color="#ef4444" />
          <Text className="text-xl font-bold text-gray-900 mt-4 text-center">
            Failed to Load Reviews
          </Text>
          <Text className="text-sm text-gray-600 mt-2 text-center">
            {error instanceof Error ? error.message : 'Something went wrong'}
          </Text>
          <TouchableOpacity
            onPress={() => refetch()}
            className="mt-6 bg-[#1c4233] px-6 py-3 rounded-lg"
          >
            <Text className="text-white font-semibold">Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Empty state
  if (!reviews || reviews.length === 0) {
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
        <View className="flex-1 items-center justify-center px-4 pt-6">
          <View className="bg-primary/10 rounded-full p-6 mb-4">
            <Icon name="message-text-outline" size={48} color="#1c4233" />
          </View>
          <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">
            No reviews yet
          </Text>
          <Text className="text-gray-600 mb-6 text-center">
            Start sharing your experiences by reviewing businesses you've visited.
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('BusinessesList' as never)}
            className="flex-row items-center bg-[#1c4233] px-6 py-3 rounded-lg"
          >
            <Icon name="store-outline" size={20} color="#ffffff" />
            <Text className="text-white font-semibold ml-2">
              Explore Businesses
            </Text>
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

      <FlatList
        data={reviews}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View className="px-4">
            <ReviewCard
              review={item}
              isDeleting={deletingId === item.id}
              onDelete={handleDelete}
            />
          </View>
        )}
        ListHeaderComponent={
          <View className="px-4 pt-6">
            {/* Header Section */}
            <View className="mb-2">
              <Text className="text-2xl font-bold text-gray-900 mb-1">
                My Reviews
              </Text>
              <Text className="text-sm text-gray-500">
                You have written {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
              </Text>
            </View>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            colors={['#1c4233']}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default ReviewScreen;


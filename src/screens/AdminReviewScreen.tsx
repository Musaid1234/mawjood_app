import React, { useState, useMemo, useEffect } from 'react';
import { View, ScrollView, RefreshControl, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { adminService, Review } from '../services/admin.service';
import ReviewStatsCards from '../components/admin/reviews/ReviewStatsCards';
import ReviewCard from '../components/admin/reviews/ReviewCard';
import { Text } from '../components/common/Text';
import { TextInput } from 'react-native';
import Toast from 'react-native-toast-message';

type TabType = 'all' | 'pending' | 'rejected';

export default function AdminReviewScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const limit = 10;

  // Query params
  const queryParams = useMemo(() => {
    const params: any = {
      page: currentPage,
      limit,
    };

    if (searchInput) params.search = searchInput;

    if (activeTab === 'pending') {
      // Use pending endpoint
    } else {
      const statusMap: Record<string, string> = {
        all: '',
        rejected: 'REJECTED',
      };
      if (statusMap[activeTab]) {
        params.deleteRequestStatus = statusMap[activeTab];
      }
    }

    return params;
  }, [currentPage, searchInput, activeTab]);

  // Fetch reviews
  const {
    data: reviewsData,
    isLoading: reviewsLoading,
    isRefetching: reviewsRefetching,
    error: reviewsError,
    refetch: refetchReviews,
  } = useQuery({
    queryKey: ['adminReviews', activeTab, queryParams],
    queryFn: () => {
      if (activeTab === 'pending') {
        return adminService.getPendingDeleteRequests(queryParams);
      }
      return adminService.getAllReviews(queryParams);
    },
    placeholderData: (previousData) => previousData,
  });

  // Fetch stats
  const {
    data: statsData,
    isLoading: statsLoading,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ['adminReviewStats'],
    queryFn: async () => {
      const [pendingResponse, allReviewsResponse, rejectedResponse] = await Promise.all([
        adminService.getPendingDeleteRequests({ page: 1, limit: 1 }),
        adminService.getAllReviews({ page: 1, limit: 1 }),
        adminService.getAllReviews({ deleteRequestStatus: 'REJECTED', page: 1, limit: 1 }),
      ]);
      return {
        pending: pendingResponse.data.pagination?.total || 0,
        total: allReviewsResponse.data.pagination?.total || 0,
        rejected: rejectedResponse.data.pagination?.total || 0,
      };
    },
    placeholderData: (previousData) => previousData,
  });

  const reviews = reviewsData?.data?.reviews || [];
  const pagination = reviewsData?.data?.pagination;
  const stats = statsData || {
    total: 0,
    pending: 0,
    rejected: 0,
  };

  // Mutations
  const approveMutation = useMutation({
    mutationFn: (reviewId: string) => adminService.approveDeleteRequest(reviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminReviews'] });
      queryClient.invalidateQueries({ queryKey: ['adminReviewStats'] });
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Delete request approved and review deleted successfully',
      });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to approve delete request',
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (reviewId: string) => adminService.rejectDeleteRequest(reviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminReviews'] });
      queryClient.invalidateQueries({ queryKey: ['adminReviewStats'] });
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Delete request rejected successfully',
      });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to reject delete request',
      });
    },
  });

  const handleApprove = (reviewId: string) => {
    approveMutation.mutate(reviewId);
  };

  const handleReject = (reviewId: string) => {
    Alert.alert(
      'Reject Delete Request',
      'Are you sure you want to reject this delete request? The review will remain visible and the user will be notified.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () => rejectMutation.mutate(reviewId),
        },
      ]
    );
  };

  const onRefresh = async () => {
    await Promise.all([refetchReviews(), refetchStats()]);
  };

  // Reset to page 1 when filters or tab change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchInput, activeTab]);

  const tabs: Array<{ id: TabType; label: string; badge?: number }> = [
    { id: 'all', label: 'All Reviews' },
    { id: 'pending', label: 'Pending Delete Requests', badge: stats.pending > 0 ? stats.pending : undefined },
    { id: 'rejected', label: 'Rejected Requests' },
  ];

  if (reviewsLoading && statsLoading && reviews.length === 0) {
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
          <Text className="text-gray-600 mt-4">Loading reviews...</Text>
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
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={reviewsRefetching}
            onRefresh={onRefresh}
            colors={['#1c4233']}
          />
        }
      >
        {/* Header */}
        <View className="px-4 pt-6 pb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-1">
            Reviews Management
          </Text>
          <Text className="text-sm text-gray-500">
            Manage all reviews and delete requests
          </Text>
        </View>

        {/* Stats Cards */}
        {/* <View className="px-4 pb-6">
          <ReviewStatsCards
            total={stats.total}
            pending={stats.pending}
            rejected={stats.rejected}
          />
        </View> */}

        {/* Tabs */}
        <View className="px-4 pb-4">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2 border-b border-gray-200">
              {tabs.map((tab) => (
                <TouchableOpacity
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id)}
                  className={`pb-3 px-4 border-b-2 ${
                    activeTab === tab.id
                      ? 'border-[#1c4233]'
                      : 'border-transparent'
                  }`}
                >
                  <View className="flex-row items-center gap-2">
                    <Text
                      className={`text-sm font-medium ${
                        activeTab === tab.id
                          ? 'text-[#1c4233]'
                          : 'text-gray-500'
                      }`}
                    >
                      {tab.label}
                    </Text>
                    {tab.badge !== undefined && tab.badge > 0 && (
                      <View className="bg-red-500 rounded-full px-2 py-0.5 min-w-[20px] items-center justify-center">
                        <Text className="text-xs font-bold text-white">
                          {tab.badge > 99 ? '99+' : tab.badge}
                        </Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Search */}
        <View className="px-4 pb-4">
          <View className="bg-white rounded-lg border border-gray-200 p-4">
            <View className="relative">
              <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
                <Icon name="magnify" size={20} color="#9ca3af" />
              </View>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-gray-900"
                placeholder="Search by user, business, or comment..."
                placeholderTextColor="#9ca3af"
                value={searchInput}
                onChangeText={setSearchInput}
              />
            </View>
          </View>
        </View>

        {/* Reviews List */}
        <View className="px-4">
          {reviewsLoading ? (
            <View className="py-8 items-center">
              <ActivityIndicator size="large" color="#1c4233" />
            </View>
          ) : reviews.length === 0 ? (
            <View className="bg-white rounded-lg border border-gray-200 p-8 items-center">
              <Icon name="star-off" size={48} color="#d1d5db" />
              <Text className="text-gray-500 mt-3 text-center">No reviews found</Text>
            </View>
          ) : (
            reviews.map((review: Review) => (
              <ReviewCard
                key={review.id}
                review={review}
                onApprove={handleApprove}
                onReject={handleReject}
                currentTab={activeTab}
              />
            ))
          )}
        </View>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <View className="px-4 py-4 flex-row items-center justify-between">
            <Text className="text-sm text-gray-600">
              Page {pagination.page} of {pagination.totalPages}
            </Text>
            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={pagination.page === 1 || reviewsLoading}
                className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
              >
                <Text className="text-sm font-medium text-gray-700">Previous</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                disabled={pagination.page >= pagination.totalPages || reviewsLoading}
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


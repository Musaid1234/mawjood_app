import React from 'react';
import { View, ScrollView, StatusBar, RefreshControl, TouchableOpacity } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import { Text } from '../components/common/Text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../store/authStore';
import { analyticsService } from '../services/analytics.service';
import { DashboardStatsCard } from '../components/dashboard/DashboardStatsCard';
import { ViewsChart } from '../components/dashboard/ViewsChart';
import { RecentActivities } from '../components/dashboard/RecentActivities';

const DashboardScreen = () => {
  const { user } = useAuthStore();
  const navigation = useNavigation();
  const {
    data: dashboardData,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: () => analyticsService.getDashboardStats(),
  });

  const stats = dashboardData?.overview;
  const recentReviews = dashboardData?.recentReviews || [];
  const viewsTrend = dashboardData?.viewsTrend || [];

  const formatViews = (views: number) => {
    return views >= 1000 ? `${(views / 1000).toFixed(1)}K` : views.toString();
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
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#1c4233" />
          <Text className="text-gray-600 mt-4">Loading dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (isError) {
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
        <View className="flex-1 items-center justify-center px-4">
          <Icon name="alert-circle" size={64} color="#ef4444" />
          <Text className="text-xl font-bold text-gray-900 mt-4 text-center">
            Failed to Load Dashboard
          </Text>
          <Text className="text-sm text-gray-600 mt-2 text-center">
            {error?.message || 'Something went wrong'}
          </Text>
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
            refreshing={isRefetching}
            onRefresh={refetch}
            colors={['#1c4233']}
          />
        }
      >
        {/* Welcome Section */}
        <View className="px-4 pt-6 pb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-1">
            Welcome back, {user?.firstName || 'User'}!
          </Text>
          <Text className="text-sm text-gray-500">
            Here's what's happening with your listings today.
          </Text>
        </View>

        {/* Stats Cards */}
        {stats && (
          <View className="px-4 pb-6">
            <View className="flex-row flex-wrap" style={{ gap: 12 }}>
              <View style={{ width: '47%' }}>
                <DashboardStatsCard
                  title="Active Listings"
                  value={stats.activeListings}
                  icon="store-outline"
                  color="#153126"
                />
              </View>
              
              <View style={{ width: '47%' }}>
                <DashboardStatsCard
                  title="Total Views"
                  value={formatViews(stats.totalViews)}
                  icon="eye-outline"
                  color="#1b4033"
                  subtitle={`${stats.todayViews} today`}
                  subtitleAsBadge={true}
                />
              </View>
              
              <View style={{ width: '47%', marginTop: 12 }}>
                <DashboardStatsCard
                  title="Reviews"
                  value={stats.totalReviews}
                  icon="star-outline"
                  color="#2d6a4f"
                />
              </View>
              
              <View style={{ width: '47%', marginTop: 12 }}>
                <DashboardStatsCard
                  title="Favorites"
                  value={stats.totalFavourites}
                  icon="heart-outline"
                  color="#40916c"
                />
              </View>
            </View>
          </View>
        )}

        {/* Views Chart */}
        <View className="px-4 pb-4">
          <ViewsChart data={viewsTrend} />
        </View>

        {/* Recent Activities */}
        <View className="px-4 pb-4">
          <RecentActivities reviews={recentReviews} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default DashboardScreen;


import React, { useEffect, useState } from 'react';
import { View, ScrollView, RefreshControl, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../store/authStore';
import { adminService, DashboardStats } from '../services/admin.service';
import StatsOverview from '../components/admin/dashboard/StatsOverview';
import BusinessStatusBreakdown from '../components/admin/dashboard/BusinessStatusBreakdown';
import BusinessGrowthChart from '../components/admin/dashboard/BusinessGrowthChart';
import BusinessByCityChart from '../components/admin/dashboard/BusinessByCityChart';
import BusinessByCategoryChart from '../components/admin/dashboard/BusinessByCategoryChart';
import PendingApprovalsList from '../components/admin/dashboard/PendingApprovalsList';
import RecentUsersList from '../components/admin/dashboard/RecentUsersList';
import SystemOverview from '../components/admin/dashboard/SystemOverview';
import QuickActions from '../components/admin/dashboard/QuickActions';
import { Text } from '../components/common/Text';

export default function AdminDashboardScreen() {
  const { user } = useAuthStore();
  const navigation = useNavigation();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminService.getDashboardStats();
      setStats(response.data);
    } catch (err: any) {
      console.error('Error fetching dashboard stats:', err);
      setError(err.message || 'Failed to fetch dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardStats();
    setRefreshing(false);
  };

  if (loading && !stats) {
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

  if (error || !stats) {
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
            {error || 'Something went wrong'}
          </Text>
          <TouchableOpacity
            onPress={fetchDashboardStats}
            className="mt-6 px-4 py-2 bg-[#1c4233] rounded-lg"
          >
            <Text className="text-white font-semibold">Retry</Text>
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

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#1c4233']}
          />
        }
      >
        {/* Welcome Section */}
        <View className="px-4 pt-6 pb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-1">
            Welcome back, {user?.firstName || 'Admin'}!
          </Text>
          <Text className="text-sm text-gray-500">
            Here's what's happening with your platform today.
          </Text>
        </View>

        {/* Stats Overview - 4 Cards */}
        <View className="px-4 pb-6">
          <StatsOverview stats={stats.overview} />
        </View>

        {/* Main Layout */}
        <View className="px-4">
          {/* Business Growth Chart */}
          <View className="pb-4">
            <BusinessGrowthChart data={stats.charts.businessGrowth} />
          </View>

          {/* Charts Row */}
          <View className="pb-4">
            <BusinessByCategoryChart data={stats.charts.businessesByCategory} />
          </View>

          <View className="pb-4">
            <BusinessByCityChart data={stats.charts.businessesByCity} />
          </View>

          {/* Pending Approvals */}
          <View className="pb-4">
            <PendingApprovalsList approvals={stats.pendingApprovals} />
          </View>

          {/* Recent Users */}
          <View className="pb-4">
            <RecentUsersList users={stats.recentUsers} />
          </View>

          {/* Business Status Breakdown */}
          <View className="pb-4">
            <BusinessStatusBreakdown status={stats.businessStatus} />
          </View>

          {/* System Overview */}
          <View className="pb-4">
            <SystemOverview system={stats.system} />
          </View>

          {/* Quick Actions */}
          <View className="pb-4">
            <QuickActions />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


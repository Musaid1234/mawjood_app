import React, { useState, useMemo } from 'react';
import { View, ScrollView, RefreshControl, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { adminService, User, UsersResponse } from '../services/admin.service';
import UserStatsCards from '../components/admin/users/UserStatsCards';
import UserCard from '../components/admin/users/UserCard';
import SearchAndFilters from '../components/admin/users/SearchAndFilters';
import EditUserModal from '../components/admin/users/EditUserModal';
import { Text } from '../components/common/Text';
import Toast from 'react-native-toast-message';

export default function AdminUsersScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState({
    role: 'all',
    status: 'all',
  });
  const [editModal, setEditModal] = useState<{
    visible: boolean;
    userId: string | null;
  }>({ visible: false, userId: null });
  const limit = 10;

  // Query params
  const queryParams = useMemo(() => ({
    page: currentPage,
    limit,
    search: searchInput || undefined,
    role: filters.role !== 'all' ? filters.role : undefined,
    status: filters.status !== 'all' ? filters.status : undefined,
  }), [currentPage, searchInput, filters.role, filters.status]);

  // Fetch users with pagination
  const {
    data: usersData,
    isLoading: usersLoading,
    isRefetching: usersRefetching,
    error: usersError,
    refetch: refetchUsers,
  } = useQuery({
    queryKey: ['adminUsers', queryParams],
    queryFn: () => adminService.getAllUsers(queryParams),
    placeholderData: (previousData) => previousData,
  });

  // Fetch all users for stats (unfiltered)
  const {
    data: allUsersData,
    isLoading: allUsersLoading,
    refetch: refetchAllUsers,
  } = useQuery({
    queryKey: ['allAdminUsers'],
    queryFn: () => adminService.getAllUsers({ page: 1, limit: 1000 }),
    placeholderData: (previousData) => previousData,
  });

  const users = usersData?.data?.users || [];
  const pagination = usersData?.data;
  const allUsers = allUsersData?.data?.users || [];

  const onRefresh = async () => {
    await Promise.all([refetchUsers(), refetchAllUsers()]);
  };

  // Mutations
  const updateRoleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      adminService.updateUserRole(userId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      queryClient.invalidateQueries({ queryKey: ['allAdminUsers'] });
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'User role updated successfully',
      });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to update user role',
      });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: string }) =>
      adminService.updateUserStatus(userId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      queryClient.invalidateQueries({ queryKey: ['allAdminUsers'] });
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'User status updated successfully',
      });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to update user status',
      });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: (userId: string) => adminService.deleteUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      queryClient.invalidateQueries({ queryKey: ['allAdminUsers'] });
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'User deleted successfully',
      });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to delete user',
      });
    },
  });

  const handleUpdateRole = (userId: string, role: string) => {
    updateRoleMutation.mutate({ userId, role });
  };

  const handleUpdateStatus = (userId: string, status: string) => {
    updateStatusMutation.mutate({ userId, status });
  };

  const handleDelete = (userId: string) => {
    Alert.alert(
      'Delete User',
      'This action cannot be undone. This will permanently delete the user account and remove all associated data.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteUserMutation.mutate(userId),
        },
      ]
    );
  };

  const handleEditSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
    queryClient.invalidateQueries({ queryKey: ['allAdminUsers'] });
  };

  // Reset to page 1 when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchInput, filters.role, filters.status]);

  if (usersLoading && allUsersLoading && allUsers.length === 0) {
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
          <Text className="text-gray-600 mt-4">Loading users...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const stats = {
    totalUsers: allUsers.length,
    activeUsers: allUsers.filter((u: User) => u.status === 'ACTIVE').length,
    businessOwners: allUsers.filter((u: User) => u.role === 'BUSINESS_OWNER').length,
    admins: allUsers.filter((u: User) => u.role === 'ADMIN').length,
  };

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
            refreshing={usersRefetching}
            onRefresh={onRefresh}
            colors={['#1c4233']}
          />
        }
      >
        {/* Welcome Section */}
        <View className="px-4 pt-6 pb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-1">
            Users Management
          </Text>
          <Text className="text-sm text-gray-500">
            Manage all users, their roles, and status
          </Text>
        </View>

        {/* Stats Cards */}
        <View className="px-4 pb-6">
          <UserStatsCards {...stats} />
        </View>

        {/* Search and Filters */}
        <View className="px-4 pb-4">
          <SearchAndFilters
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            roleFilter={filters.role}
            onRoleFilterChange={(value) => setFilters((prev) => ({ ...prev, role: value }))}
            statusFilter={filters.status}
            onStatusFilterChange={(value) => setFilters((prev) => ({ ...prev, status: value }))}
          />
        </View>

        {/* Users List */}
        <View className="px-4">
          {usersLoading ? (
            <View className="py-8 items-center">
              <ActivityIndicator size="large" color="#1c4233" />
            </View>
          ) : users.length === 0 ? (
            <View className="bg-white rounded-lg border border-gray-200 p-8 items-center">
              <Icon name="account-off" size={48} color="#d1d5db" />
              <Text className="text-gray-500 mt-3 text-center">No users found</Text>
            </View>
          ) : (
            users.map((user: User) => (
              <UserCard
                key={user.id}
                user={user}
                onEdit={(userId) => setEditModal({ visible: true, userId })}
                onUpdateRole={handleUpdateRole}
                onUpdateStatus={handleUpdateStatus}
                onDelete={handleDelete}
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
                disabled={pagination.page === 1 || usersLoading}
                className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
              >
                <Text className="text-sm font-medium text-gray-700">Previous</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                disabled={pagination.page >= pagination.totalPages || usersLoading}
                className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
              >
                <Text className="text-sm font-medium text-gray-700">Next</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Edit User Modal */}
      <EditUserModal
        visible={editModal.visible}
        userId={editModal.userId}
        onClose={() => setEditModal({ visible: false, userId: null })}
        onSuccess={handleEditSuccess}
      />
    </SafeAreaView>
  );
}


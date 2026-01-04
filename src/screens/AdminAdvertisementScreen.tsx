import React, { useState, useCallback } from 'react';
import { View, ScrollView, RefreshControl, TouchableOpacity, StatusBar, ActivityIndicator, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../components/common/Text';
import Toast from 'react-native-toast-message';
import { advertisementService, Advertisement } from '../services/advertisement.service';
import AdvertisementCard from '../components/admin/advertisements/AdvertisementCard';
import ViewAdvertisementModal from '../components/admin/advertisements/ViewAdvertisementModal';
import DeleteConfirmModal from '../components/admin/advertisements/DeleteConfirmModal';
import AdvertisementFormModal from '../components/admin/advertisements/AdvertisementFormModal';
import CustomPicker from '../components/admin/users/CustomPicker';

export default function AdminAdvertisementScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [adTypeFilter, setAdTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [selectedAdvertisement, setSelectedAdvertisement] = useState<Advertisement | null>(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [adToDelete, setAdToDelete] = useState<string | null>(null);
  const [formModalVisible, setFormModalVisible] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingAdId, setEditingAdId] = useState<string | undefined>();
  const [editingAdvertisement, setEditingAdvertisement] = useState<Advertisement | null>(null);
  const [togglingAdId, setTogglingAdId] = useState<string | null>(null);
  const limit = 10;

  // Debounce search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch all advertisements for stats (unfiltered)
  const { data: allAdsData } = useQuery({
    queryKey: ['advertisements-stats'],
    queryFn: async () => {
      const response = await advertisementService.getAllAdvertisements({ page: 1, limit: 1000 });
      return response.advertisements || [];
    },
    staleTime: 30000,
  });

  const allAdvertisements = allAdsData || [];

  // Fetch filtered advertisements
  const {
    data: advertisementsResponse,
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ['advertisements', currentPage, debouncedSearch, adTypeFilter, statusFilter],
    queryFn: async () => {
      const params: any = {
        page: currentPage,
        limit,
      };
      if (debouncedSearch) params.search = debouncedSearch;
      if (adTypeFilter && adTypeFilter !== 'all') params.adType = adTypeFilter;
      if (statusFilter && statusFilter !== 'all') params.isActive = statusFilter;

      const response = await advertisementService.getAllAdvertisements(params);
      return response;
    },
    placeholderData: (previousData) => previousData,
  });

  const advertisements = advertisementsResponse?.advertisements || [];
  const pagination = advertisementsResponse?.pagination;

  // Toggle active mutation
  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      advertisementService.toggleAdvertisementStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['advertisements'] });
      queryClient.invalidateQueries({ queryKey: ['advertisements-stats'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'Advertisement status updated successfully' });
      setTogglingAdId(null);
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to update advertisement status' });
      setTogglingAdId(null);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => advertisementService.deleteAdvertisement(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['advertisements'] });
      queryClient.invalidateQueries({ queryKey: ['advertisements-stats'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'Advertisement deleted successfully' });
      setDeleteModalVisible(false);
      setAdToDelete(null);
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to delete advertisement' });
    },
  });

  // Fetch advertisement for edit
  const { data: editAdData } = useQuery({
    queryKey: ['advertisement', editingAdId],
    queryFn: async () => {
      if (!editingAdId) return null;
      return await advertisementService.getAdvertisementById(editingAdId);
    },
    enabled: !!editingAdId && formModalVisible && formMode === 'edit',
  });

  React.useEffect(() => {
    if (editAdData) {
      setEditingAdvertisement(editAdData);
    }
  }, [editAdData]);

  const handleView = (ad: Advertisement) => {
    setSelectedAdvertisement(ad);
    setViewModalVisible(true);
  };

  const handleEdit = (adId: string) => {
    setEditingAdId(adId);
    setFormMode('edit');
    setFormModalVisible(true);
  };

  const handleDelete = (adId: string) => {
    setAdToDelete(adId);
    setDeleteModalVisible(true);
  };

  const handleToggleActive = (adId: string, isActive: boolean) => {
    setTogglingAdId(adId);
    toggleMutation.mutate({ id: adId, isActive });
  };

  const handleCreate = () => {
    setEditingAdId(undefined);
    setEditingAdvertisement(null);
    setFormMode('create');
    setFormModalVisible(true);
  };

  const handleFormSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['advertisements'] });
    queryClient.invalidateQueries({ queryKey: ['advertisements-stats'] });
    setFormModalVisible(false);
    setEditingAdId(undefined);
    setEditingAdvertisement(null);
  };

  const handleFormClose = () => {
    setFormModalVisible(false);
    setEditingAdId(undefined);
    setEditingAdvertisement(null);
  };

  const confirmDelete = () => {
    if (!adToDelete) return;
    deleteMutation.mutate(adToDelete);
  };

  const onRefresh = useCallback(async () => {
    await Promise.all([
      refetch(),
      queryClient.invalidateQueries({ queryKey: ['advertisements-stats'] }),
    ]);
  }, [refetch, queryClient]);

  // Reset page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, adTypeFilter, statusFilter]);

  // Calculate stats
  const stats = React.useMemo(() => {
    return {
      total: allAdvertisements.length,
      active: allAdvertisements.filter((ad) => ad?.isActive).length,
      homepage: allAdvertisements.filter((ad) => ad?.adType === 'HOMEPAGE').length,
      category: allAdvertisements.filter((ad) => ad?.adType === 'CATEGORY').length,
    };
  }, [allAdvertisements]);

  if (isLoading && advertisements.length === 0) {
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
          <Text className="text-gray-600 mt-4">Loading advertisements...</Text>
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
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={onRefresh} colors={['#1c4233']} />}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="px-4 pt-6 pb-4">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-1">
              <Text className="text-2xl font-bold text-gray-900 mb-1">Advertisements Management</Text>
              <Text className="text-sm text-gray-600">
                Manage all advertisements, banners, and promotional content
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleCreate}
              className="bg-[#1c4233] rounded-lg px-4 py-2 flex-row items-center"
            >
              <Icon name="plus" size={18} color="white" />
              <Text className="text-white font-medium ml-2">Create</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Cards */}
        {/* <View className="px-4 pb-4">
          <View className="flex-row flex-wrap gap-3">
            <View className="bg-[#1c4233] rounded-lg p-4 flex-1 min-w-[45%]">
              <Text className="text-sm text-white opacity-90">Total Advertisements</Text>
              <Text className="text-3xl font-bold text-white mt-1">{stats.total}</Text>
            </View>
            <View className="bg-[#245240] rounded-lg p-4 flex-1 min-w-[45%]">
              <Text className="text-sm text-white opacity-90">Active</Text>
              <Text className="text-3xl font-bold text-white mt-1">{stats.active}</Text>
            </View>
            <View className="bg-[#2d624d] rounded-lg p-4 flex-1 min-w-[45%]">
              <Text className="text-sm text-white opacity-90">Homepage Ads</Text>
              <Text className="text-3xl font-bold text-white mt-1">{stats.homepage}</Text>
            </View>
            <View className="bg-[#36725a] rounded-lg p-4 flex-1 min-w-[45%]">
              <Text className="text-sm text-white opacity-90">Category Ads</Text>
              <Text className="text-3xl font-bold text-white mt-1">{stats.category}</Text>
            </View>
          </View>
        </View> */}

        {/* Filters */}
        <View className="px-4 pb-4 space-y-3">
          {/* Search */}
          <View className="relative">
            <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
              <Icon name="magnify" size={20} color="#9ca3af" />
            </View>
            <TextInput
              className="bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-gray-900"
              placeholder="Search by title..."
              value={searchInput}
              onChangeText={setSearchInput}
            />
          </View>

          {/* Filters Row */}
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Text className="text-sm font-medium text-gray-700 mb-2">Type</Text>
              <CustomPicker
                value={adTypeFilter}
                items={[
                  { label: 'All Types', value: 'all' },
                  { label: 'Category Sidebar', value: 'CATEGORY' },
                  { label: 'Business Listing', value: 'BUSINESS_LISTING' },
                  { label: 'Blog Listing', value: 'BLOG_LISTING' },
                  { label: 'Homepage', value: 'HOMEPAGE' },
                  { label: 'Hero Strip', value: 'HERO_STRIP' },
                  { label: 'Top Banner', value: 'TOP' },
                  { label: 'Footer Banner', value: 'FOOTER' },
                ]}
                onValueChange={setAdTypeFilter}
              />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-medium text-gray-700 mb-2">Status</Text>
              <CustomPicker
                value={statusFilter}
                items={[
                  { label: 'All Status', value: 'all' },
                  { label: 'Active', value: 'true' },
                  { label: 'Inactive', value: 'false' },
                ]}
                onValueChange={setStatusFilter}
              />
            </View>
          </View>
        </View>

        {/* Advertisements List */}
        {isLoading && advertisements.length === 0 ? (
          <View className="flex-1 items-center justify-center py-12">
            <ActivityIndicator size="large" color="#1c4233" />
          </View>
        ) : advertisements.length > 0 ? (
          <View className="px-4">
            {advertisements.map((ad: Advertisement) => (
              <AdvertisementCard
                key={ad.id}
                advertisement={ad}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggleActive={handleToggleActive}
                isToggling={togglingAdId === ad.id}
              />
            ))}
          </View>
        ) : (
          <View className="flex-1 items-center justify-center px-4 py-12">
            <Icon name="bullhorn-outline" size={64} color="#d1d5db" />
            <Text className="text-xl font-bold text-gray-900 mt-4 text-center">
              No Advertisements Found
            </Text>
            <Text className="text-sm text-gray-600 mt-2 text-center">
              {searchInput || adTypeFilter !== 'all' || statusFilter !== 'all'
                ? 'Try adjusting your search or filter criteria.'
                : 'Create your first advertisement to get started.'}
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
                onPress={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={pagination.page === 1 || isLoading}
                className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
                style={{ opacity: pagination.page === 1 || isLoading ? 0.5 : 1 }}
              >
                <Text className="text-sm font-medium text-gray-700">Previous</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))}
                disabled={pagination.page >= pagination.totalPages || isLoading}
                className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
                style={{ opacity: pagination.page >= pagination.totalPages || isLoading ? 0.5 : 1 }}
              >
                <Text className="text-sm font-medium text-gray-700">Next</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* View Modal */}
      <ViewAdvertisementModal
        visible={viewModalVisible}
        advertisement={selectedAdvertisement}
        onClose={() => {
          setViewModalVisible(false);
          setSelectedAdvertisement(null);
        }}
      />

      {/* Delete Confirm Modal */}
      <DeleteConfirmModal
        visible={deleteModalVisible}
        onClose={() => {
          setDeleteModalVisible(false);
          setAdToDelete(null);
        }}
        onConfirm={confirmDelete}
        isDeleting={deleteMutation.isPending}
      />

      {/* Form Modal */}
      <AdvertisementFormModal
        visible={formModalVisible}
        mode={formMode}
        adId={editingAdId}
        advertisement={editingAdvertisement}
        onClose={handleFormClose}
        onSuccess={handleFormSuccess}
      />
    </SafeAreaView>
  );
}


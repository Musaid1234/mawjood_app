import React, { useState, useMemo } from 'react';
import { View, FlatList, TouchableOpacity, RefreshControl, Alert, StatusBar } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { enquiryService, Enquiry, EnquiryStatus, EnquiryFilters } from '../services/enquiry.service';
import { EnquiryCard } from '../components/dashboard/EnquiryCard';
import { EnquirySkeleton } from '../components/skeletons/EnquirySkeleton';
import { EnquiryFilters as FiltersComponent } from '../components/dashboard/EnquiryFilters';
import { EnquiryViewModal } from '../components/dashboard/EnquiryViewModal';
import { EnquiryUpdateModal } from '../components/dashboard/EnquiryUpdateModal';
import Toast from 'react-native-toast-message';

const EnquiriesScreen = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<EnquiryStatus | 'all'>('all');
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const filters: EnquiryFilters = useMemo(() => ({
    page: currentPage,
    limit: 20,
    status: statusFilter !== 'all' ? statusFilter : undefined,
    search: searchTerm.trim() || undefined,
  }), [currentPage, statusFilter, searchTerm]);

  const {
    data,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['business-enquiries', filters],
    queryFn: () => enquiryService.getBusinessEnquiries(filters),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status, response }: { id: string; status: EnquiryStatus; response?: string }) =>
      enquiryService.updateEnquiryStatus(id, { status, response }),
    onSuccess: () => {
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Enquiry status updated successfully',
      });
      setUpdateModalVisible(false);
      queryClient.invalidateQueries({ queryKey: ['business-enquiries'] });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.message || 'Failed to update enquiry status',
      });
    },
  });

  const enquiries = data?.enquiries || [];
  const pagination = data?.pagination;

  const handleStatusFilter = () => {
    Alert.alert('Filter by Status', 'Select a status to filter enquiries', [
      { text: 'All Statuses', onPress: () => setStatusFilter('all'), style: 'default' as const },
      { text: 'Open', onPress: () => setStatusFilter(EnquiryStatus.OPEN), style: 'default' as const },
      { text: 'In Progress', onPress: () => setStatusFilter(EnquiryStatus.IN_PROGRESS), style: 'default' as const },
      { text: 'Closed', onPress: () => setStatusFilter(EnquiryStatus.CLOSED), style: 'default' as const },
      { text: 'Rejected', onPress: () => setStatusFilter(EnquiryStatus.REJECTED), style: 'default' as const },
      { text: 'Cancel', style: 'cancel' as const },
    ]);
  };

  const handleView = (enquiry: Enquiry) => {
    setSelectedEnquiry(enquiry);
    setViewModalVisible(true);
  };

  const handleUpdate = (enquiry: Enquiry) => {
    setSelectedEnquiry(enquiry);
    setUpdateModalVisible(true);
  };

  const handleUpdateStatus = (status: EnquiryStatus, response?: string) => {
    if (!selectedEnquiry) return;
    updateMutation.mutate({ id: selectedEnquiry.id, status, response });
  };

  const closeViewModal = () => {
    setViewModalVisible(false);
    setSelectedEnquiry(null);
  };

  const closeUpdateModal = () => {
    setUpdateModalVisible(false);
    setSelectedEnquiry(null);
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
          <EnquirySkeleton count={5} />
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
            Failed to Load Enquiries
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
        data={enquiries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View className="px-4">
            <EnquiryCard
              enquiry={item}
              onView={handleView}
              onUpdate={handleUpdate}
            />
          </View>
        )}
        ListHeaderComponent={
          <View className="px-4 pt-6">
            <View className="mb-2">
              <Text className="text-2xl font-bold text-gray-900 mb-1">
                Business Enquiries
              </Text>
              <Text className="text-sm text-gray-500">
                View and manage incoming requests
              </Text>
            </View>
            <FiltersComponent
              searchTerm={searchTerm}
              statusFilter={statusFilter}
              onSearchChange={setSearchTerm}
              onStatusChange={() => handleStatusFilter()}
            />
          </View>
        }
        ListEmptyComponent={
          <View className="px-4 items-center pb-8">
            <View className="bg-white rounded-2xl p-8 items-center w-full">
              <Icon name="message-text-outline" size={48} color="#9ca3af" />
              <Text className="text-xl font-semibold text-gray-900 mb-2 mt-4">
                No enquiries found
              </Text>
              <Text className="text-gray-600 text-center">
                {searchTerm || statusFilter !== 'all'
                  ? 'Try adjusting your search or filter criteria.'
                  : 'No enquiries match your criteria.'}
              </Text>
            </View>
          </View>
        }
        ListFooterComponent={
          pagination && pagination.pages > 1 ? (
            <View className="px-4 py-4 flex-row items-center justify-between">
              <Text className="text-sm text-gray-600">
                Page {pagination.page} of {pagination.pages}
              </Text>
              <View className="flex-row gap-2">
                <TouchableOpacity
                  onPress={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={pagination.page === 1}
                  className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
                >
                  <Text className="text-sm font-medium text-gray-700">Previous</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setCurrentPage(p => Math.min(pagination.pages, p + 1))}
                  disabled={pagination.page >= pagination.pages}
                  className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
                >
                  <Text className="text-sm font-medium text-gray-700">Next</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null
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

      <EnquiryViewModal
        visible={viewModalVisible}
        enquiry={selectedEnquiry}
        onClose={closeViewModal}
        onUpdate={() => {
          closeViewModal();
          if (selectedEnquiry) handleUpdate(selectedEnquiry);
        }}
      />

      <EnquiryUpdateModal
        visible={updateModalVisible}
        enquiry={selectedEnquiry}
        onClose={closeUpdateModal}
        onUpdate={handleUpdateStatus}
        isUpdating={updateMutation.isPending}
      />
    </SafeAreaView>
  );
};

export default EnquiriesScreen;


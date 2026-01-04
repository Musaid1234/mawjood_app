import React, { useState, useCallback, useEffect } from 'react';
import { View, ScrollView, RefreshControl, TouchableOpacity, StatusBar, ActivityIndicator, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../components/common/Text';
import { enquiryService, Enquiry, EnquiryStatus } from '../services/enquiry.service';
import { categoryService, Category } from '../services/category.service';
import EnquiryCard from '../components/admin/enquiries/EnquiryCard';
import ViewEnquiryModal from '../components/admin/enquiries/ViewEnquiryModal';
import CustomPicker from '../components/admin/users/CustomPicker';

export default function AdminEnquiriesScreen() {
  const navigation = useNavigation();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const limit = 10;

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch categories
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const categories = await categoryService.fetchCategories(1, 100);
      return categories || [];
    },
  });

  const categories = categoriesData || [];

  // Fetch all enquiries for stats (unfiltered)
  const { data: allEnquiriesData } = useQuery({
    queryKey: ['enquiries-stats'],
    queryFn: async () => {
      const response = await enquiryService.getAllEnquiries({ page: 1, limit: 1000 });
      return response.enquiries || [];
    },
    staleTime: 30000,
  });

  const allEnquiries = allEnquiriesData || [];

  // Fetch filtered enquiries
  const {
    data: enquiriesResponse,
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ['enquiries', currentPage, debouncedSearch, statusFilter, categoryFilter],
    queryFn: async () => {
      const params: any = {
        page: currentPage,
        limit,
      };
      if (debouncedSearch) params.search = debouncedSearch;
      if (statusFilter && statusFilter !== 'all') params.status = statusFilter as EnquiryStatus;
      if (categoryFilter && categoryFilter !== 'all') params.categoryId = categoryFilter;

      const response = await enquiryService.getAllEnquiries(params);
      return response;
    },
    placeholderData: (previousData) => previousData,
  });

  const enquiries = enquiriesResponse?.enquiries || [];
  const pagination = enquiriesResponse?.pagination;

  // Calculate stats from ALL enquiries (not filtered)
  const stats = {
    total: allEnquiries.length,
    open: allEnquiries.filter((e) => e.status === EnquiryStatus.OPEN).length,
    inProgress: allEnquiries.filter((e) => e.status === EnquiryStatus.IN_PROGRESS).length,
    closed: allEnquiries.filter((e) => e.status === EnquiryStatus.CLOSED).length,
  };

  const handleView = (enquiry: Enquiry) => {
    setSelectedEnquiry(enquiry);
    setViewModalVisible(true);
  };

  const onRefresh = useCallback(async () => {
    await refetch();
  }, [refetch]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, statusFilter, categoryFilter]);

  if (isLoading && enquiries.length === 0) {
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
          <Text className="text-gray-600 mt-4">Loading enquiries...</Text>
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
              <Text className="text-2xl font-bold text-gray-900 mb-1">Enquiries Management</Text>
              <Text className="text-sm text-gray-600">
                Manage all business enquiries from users
              </Text>
            </View>
          </View>
        </View>

        {/* Stats Cards */}
        {/* <View className="px-4 pb-4">
          <View className="flex-row flex-wrap gap-3">
            <View className="bg-[#1c4233] rounded-lg p-4 flex-1 min-w-[45%]">
              <Text className="text-sm text-white opacity-90">Total Enquiries</Text>
              <Text className="text-3xl font-bold text-white mt-1">{stats.total}</Text>
            </View>
            <View className="bg-[#245240] rounded-lg p-4 flex-1 min-w-[45%]">
              <Text className="text-sm text-white opacity-90">Open</Text>
              <Text className="text-3xl font-bold text-white mt-1">{stats.open}</Text>
            </View>
            <View className="bg-[#2d624d] rounded-lg p-4 flex-1 min-w-[45%]">
              <Text className="text-sm text-white opacity-90">In Progress</Text>
              <Text className="text-3xl font-bold text-white mt-1">{stats.inProgress}</Text>
            </View>
            <View className="bg-[#36725a] rounded-lg p-4 flex-1 min-w-[45%]">
              <Text className="text-sm text-white opacity-90">Closed</Text>
              <Text className="text-3xl font-bold text-white mt-1">{stats.closed}</Text>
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
              placeholder="Search by name, email, phone, message, or business..."
              value={searchInput}
              onChangeText={setSearchInput}
            />
          </View>

          {/* Filters Row */}
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Text className="text-sm font-medium text-gray-700 mb-2">Status</Text>
              <CustomPicker
                value={statusFilter}
                items={[
                  { label: 'All Status', value: 'all' },
                  { label: 'Open', value: 'OPEN' },
                  { label: 'In Progress', value: 'IN_PROGRESS' },
                  { label: 'Closed', value: 'CLOSED' },
                  { label: 'Rejected', value: 'REJECTED' },
                ]}
                onValueChange={setStatusFilter}
              />
            </View>
            {categories.length > 0 && (
              <View className="flex-1">
                <Text className="text-sm font-medium text-gray-700 mb-2">Category</Text>
                <CustomPicker
                  value={categoryFilter}
                  items={[
                    { label: 'All Categories', value: 'all' },
                    ...categories.map((cat) => ({ label: cat.name, value: cat.id })),
                  ]}
                  onValueChange={setCategoryFilter}
                />
              </View>
            )}
          </View>
        </View>

        {/* Enquiries List */}
        {isLoading && enquiries.length === 0 ? (
          <View className="flex-1 items-center justify-center py-12">
            <ActivityIndicator size="large" color="#1c4233" />
          </View>
        ) : enquiries.length > 0 ? (
          <View className="px-4">
            {enquiries.map((enquiry: Enquiry) => (
              <EnquiryCard
                key={enquiry.id}
                enquiry={enquiry}
                onView={handleView}
              />
            ))}
          </View>
        ) : (
          <View className="flex-1 items-center justify-center px-4 py-12">
            <Icon name="message-text-outline" size={64} color="#d1d5db" />
            <Text className="text-xl font-bold text-gray-900 mt-4 text-center">
              No Enquiries Found
            </Text>
            <Text className="text-sm text-gray-600 mt-2 text-center">
              {searchInput || statusFilter !== 'all' || categoryFilter !== 'all'
                ? 'Try adjusting your search or filter criteria.'
                : 'No enquiries have been submitted yet.'}
            </Text>
          </View>
        )}

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <View className="px-4 py-4 flex-row items-center justify-between">
            <Text className="text-sm text-gray-600">
              Page {pagination.page} of {pagination.pages}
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
                onPress={() => setCurrentPage((p) => Math.min(pagination.pages, p + 1))}
                disabled={pagination.page >= pagination.pages || isLoading}
                className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
                style={{ opacity: pagination.page >= pagination.pages || isLoading ? 0.5 : 1 }}
              >
                <Text className="text-sm font-medium text-gray-700">Next</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* View Enquiry Modal */}
      <ViewEnquiryModal
        visible={viewModalVisible}
        enquiry={selectedEnquiry}
        onClose={() => {
          setViewModalVisible(false);
          setSelectedEnquiry(null);
        }}
      />
    </SafeAreaView>
  );
}


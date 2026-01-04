import React, { useState, useMemo } from 'react';
import { View, FlatList, RefreshControl, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { enquiryService, Enquiry, EnquiryStatus, EnquiryFilters } from '../services/enquiry.service';
import { MyEnquiryCard } from '../components/enquiries/MyEnquiryCard';
import { MyEnquiryHeader } from '../components/enquiries/MyEnquiryHeader';
import { MyEnquiryViewModal } from '../components/enquiries/MyEnquiryViewModal';
import { Text } from '../components/common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

type MyEnquiriesScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MyEnquiries'>;

const MyEnquiriesScreen = () => {
  const navigation = useNavigation<MyEnquiriesScreenNavigationProp>();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<EnquiryStatus | 'all'>('all');
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const limit = 20;

  const filters: EnquiryFilters = useMemo(
    () => ({
      page,
      limit,
      status: statusFilter !== 'all' ? statusFilter : undefined,
    }),
    [page, statusFilter]
  );

  const {
    data: enquiriesData,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['user-enquiries', filters],
    queryFn: () => enquiryService.getUserEnquiries(filters),
  });

  const enquiries = enquiriesData?.enquiries || [];
  const pagination = enquiriesData?.pagination;
  const totalPages = pagination?.pages || 1;

  const handleEnquiryPress = (enquiry: Enquiry) => {
    setSelectedEnquiry(enquiry);
    setViewModalVisible(true);
  };

  const handleCloseModal = () => {
    setViewModalVisible(false);
    setSelectedEnquiry(null);
  };

  const handleLoadMore = () => {
    if (!isLoading && page < totalPages) {
      setPage((prev) => prev + 1);
    }
  };

  const handleRefresh = () => {
    setPage(1);
    refetch();
  };

  if (isLoading && page === 1) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <View style={styles.headerContainer}>
          <MyEnquiryHeader
            selectedStatus={statusFilter}
            onStatusChange={setStatusFilter}
          />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1c4233" />
          <Text style={styles.loadingText}>Loading enquiries...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      {/* Header */}
      <View style={styles.headerContainer}>
        <MyEnquiryHeader
          selectedStatus={statusFilter}
          onStatusChange={(status) => {
            setStatusFilter(status);
            setPage(1);
          }}
        />
      </View>

      {enquiries.length === 0 && !isLoading ? (
        <View style={styles.emptyContainer}>
          <Icon name="message-text-outline" size={64} color="#9ca3af" />
          <Text style={styles.emptyText}>No enquiries yet</Text>
          <Text style={styles.emptySubText}>Your enquiries will appear here</Text>
        </View>
      ) : (
        <FlatList
          data={enquiries}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.cardContainer}>
              <MyEnquiryCard enquiry={item} onPress={handleEnquiryPress} />
            </View>
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isRefetching && page === 1} onRefresh={handleRefresh} />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isLoading && page > 1 ? (
              <View style={styles.loadingMoreContainer}>
                <ActivityIndicator size="small" color="#1c4233" />
                <Text style={styles.loadingMoreText}>Loading more...</Text>
              </View>
            ) : pagination && pagination.pages > 1 ? (
              <View style={styles.paginationContainer}>
                <Text style={styles.paginationText}>
                  Showing {(page - 1) * limit + 1} to {Math.min(page * limit, pagination.total)} of{' '}
                  {pagination.total} enquiries
                </Text>
                <View style={styles.paginationButtons}>
                  <TouchableOpacity
                    onPress={() => setPage((prev) => Math.max(1, prev - 1))}
                    disabled={page === 1 || isLoading}
                    style={[styles.paginationButton, (page === 1 || isLoading) && styles.paginationButtonDisabled]}
                  >
                    <Text style={styles.paginationButtonText}>Previous</Text>
                  </TouchableOpacity>
                  <Text style={styles.paginationPageText}>
                    Page {page} of {pagination.pages}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setPage((prev) => prev + 1)}
                    disabled={page >= pagination.pages || isLoading}
                    style={[
                      styles.paginationButton,
                      (page >= pagination.pages || isLoading) && styles.paginationButtonDisabled,
                    ]}
                  >
                    <Text style={styles.paginationButtonText}>Next</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null
          }
        />
      )}

      {/* View Modal */}
      <MyEnquiryViewModal
        visible={viewModalVisible}
        enquiry={selectedEnquiry}
        onClose={handleCloseModal}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  headerContainer: {
    backgroundColor: '#ffffff',
  },
  listContent: {
    padding: 16,
    paddingBottom: 24,
  },
  cardContainer: {
    marginBottom: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#666666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 18,
    color: '#666666',
    textAlign: 'center',
  },
  emptySubText: {
    marginTop: 5,
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
  },
  loadingMoreContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  loadingMoreText: {
    marginTop: 8,
    color: '#666666',
  },
  paginationContainer: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    marginTop: 8,
    borderRadius: 12,
  },
  paginationText: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 12,
  },
  paginationButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  paginationButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  paginationButtonDisabled: {
    opacity: 0.5,
  },
  paginationButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#374151',
  },
  paginationPageText: {
    fontSize: 13,
    color: '#6b7280',
  },
});

export default MyEnquiriesScreen;


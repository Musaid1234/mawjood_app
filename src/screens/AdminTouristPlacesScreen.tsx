import React, { useState, useMemo, useCallback } from 'react';
import { View, ScrollView, RefreshControl, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../components/common/Text';
import Toast from 'react-native-toast-message';
import { touristPlaceService, TouristPlace } from '../services/touristPlace.service';
import TouristPlaceStatsCards from '../components/admin/tourist-places/TouristPlaceStatsCards';
import TouristPlaceCard from '../components/admin/tourist-places/TouristPlaceCard';
import TouristPlaceFilters from '../components/admin/tourist-places/TouristPlaceFilters';

export default function AdminTouristPlacesScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const limit = 10;

  // Fetch tourist places
  const {
    data: placesResponse,
    isLoading: placesLoading,
    isRefetching: placesRefetching,
    refetch: refetchPlaces,
  } = useQuery({
    queryKey: ['adminTouristPlaces', searchInput, currentPage],
    queryFn: () => touristPlaceService.getAllAdmin({
      page: currentPage,
      limit,
      search: searchInput || undefined,
    }),
    placeholderData: (previousData) => previousData,
  });

  const places = placesResponse?.data?.touristPlaces || [];
  const pagination = placesResponse?.data?.pagination;

  // Filter places client-side (status)
  const filteredPlaces = useMemo(() => {
    let filtered = [...places];

    if (statusFilter !== 'all') {
      filtered = filtered.filter((place) => {
        if (statusFilter === 'active') return place.isActive === true;
        if (statusFilter === 'inactive') return place.isActive === false;
        return true;
      });
    }

    return filtered;
  }, [places, statusFilter]);

  // Calculate stats
  const stats = useMemo(() => {
    const total = places.length;
    const active = places.filter((p) => p.isActive).length;
    const inactive = total - active;
    return { totalPlaces: total, activePlaces: active, inactivePlaces: inactive };
  }, [places]);

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (placeId: string) => touristPlaceService.delete(placeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminTouristPlaces'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'Tourist place deleted successfully' });
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to delete tourist place' });
    },
  });

  const handleEdit = (place: TouristPlace) => {
    (navigation as any).navigate('AdminTouristPlaceEdit', { placeId: place.id });
  };

  const handleDelete = (placeId: string) => {
    Alert.alert('Delete Tourist Place', 'Are you sure you want to delete this tourist place? This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteMutation.mutate(placeId) },
    ]);
  };

  const onRefresh = useCallback(async () => {
    await refetchPlaces();
  }, [refetchPlaces]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchInput, statusFilter]);

  if (placesLoading && places.length === 0) {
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
          <Text className="text-gray-600 mt-4">Loading tourist places...</Text>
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
        refreshControl={<RefreshControl refreshing={placesRefetching} onRefresh={onRefresh} colors={['#1c4233']} />}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="px-4 pt-6 pb-4">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-1">
              <Text className="text-2xl font-bold text-gray-900 mb-1">Tourist Places</Text>
              <Text className="text-sm text-gray-600">
                Manage tourist places and travel guides
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => (navigation as any).navigate('AdminTouristPlaceAdd')}
              className="bg-[#1c4233] rounded-lg px-4 py-2"
            >
              <Icon name="plus" size={20} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Cards */}
        {/* <View className="px-4 pb-4">
          <TouristPlaceStatsCards {...stats} />
        </View> */}

        {/* Filters */}
        <View className="px-4 pb-4">
          <TouristPlaceFilters
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
          />
        </View>

        {/* Places List */}
        {placesLoading ? (
          <View className="flex-1 items-center justify-center py-12">
            <ActivityIndicator size="large" color="#1c4233" />
          </View>
        ) : filteredPlaces.length > 0 ? (
          <View className="px-4">
            {filteredPlaces.map((place) => (
              <TouristPlaceCard
                key={place.id}
                touristPlace={place}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </View>
        ) : (
          <View className="flex-1 items-center justify-center px-4 py-12">
            <Icon name="map-off-outline" size={64} color="#d1d5db" />
            <Text className="text-xl font-bold text-gray-900 mt-4 text-center">
              No Tourist Places Found
            </Text>
            <Text className="text-sm text-gray-600 mt-2 text-center">
              Try adjusting your search or filter criteria.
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
                onPress={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={pagination.page === 1 || placesLoading}
                className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
              >
                <Text className="text-sm font-medium text-gray-700">Previous</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                disabled={pagination.page >= pagination.totalPages || placesLoading}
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


import React, { useState, useMemo } from 'react';
import { View, FlatList, TouchableOpacity, TextInput, RefreshControl, Alert, StatusBar } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import { Text } from '../components/common/Text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { businessService, Business } from '../services/business.service';
import { MyListingCard } from '../components/dashboard/MyListingCard';
import { MyListingSkeleton } from '../components/skeletons/MyListingSkeleton';
import Toast from 'react-native-toast-message';

const MyListingScreen = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');

  const {
    data: businesses,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery<Business[]>({
    queryKey: ['my-businesses'],
    queryFn: () => businessService.getMyBusinesses(),
  });

  // Filter businesses by search term
  const filteredBusinesses = useMemo(() => {
    if (!businesses) return [];
    if (!searchTerm.trim()) return businesses;

    const searchLower = searchTerm.toLowerCase();
    return businesses.filter((business) =>
      business.name.toLowerCase().includes(searchLower)
    );
  }, [businesses, searchTerm]);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => businessService.deleteBusiness(id),
    onSuccess: () => {
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Business listing deleted successfully!',
      });
      queryClient.invalidateQueries({ queryKey: ['my-businesses'] });
    },
    onError: (error: any) => {
      console.error('Delete business error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.message || 'Failed to delete business listing',
      });
    },
  });

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleEdit = (businessId: string) => {
    // Navigate to edit screen - you'll need to add this route
    // navigation.navigate('EditListing', { businessId });
    Alert.alert('Edit Listing', 'Edit functionality will be implemented soon');
  };

  const handleAddListing = () => {
    // Navigate to add listing screen - you'll need to add this route
    // navigation.navigate('AddListing');
    Alert.alert('Add Listing', 'Add listing functionality will be implemented soon');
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
        <View className="flex-1 pt-16">
          <MyListingSkeleton count={5} />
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
        <View className="flex-1 items-center justify-center px-4 pt-16">
          <Icon name="alert-circle" size={64} color="#ef4444" />
          <Text className="text-xl font-bold text-gray-900 mt-4 text-center">
            Failed to Load Listings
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
  if (!businesses || businesses.length === 0) {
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
        <View className="flex-1 items-center justify-center px-4 pt-16">
          <View className="bg-primary/10 rounded-full p-6 mb-4">
            <Icon name="store-outline" size={48} color="#1c4233" />
          </View>
          <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">
            No listings yet
          </Text>
          <Text className="text-gray-600 mb-6 text-center">
            Start growing your business by creating your first listing.
            It only takes a few minutes!
          </Text>
          <TouchableOpacity
            onPress={handleAddListing}
            className="flex-row items-center bg-[#1c4233] px-6 py-3 rounded-lg"
          >
            <Icon name="plus-circle" size={20} color="#ffffff" />
            <Text className="text-white font-semibold ml-2">
              Create Your First Listing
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
        data={filteredBusinesses}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MyListingCard
            business={item}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
        ListHeaderComponent={
          <View className="px-4 pt-6">
            {/* Header Section */}
            <View className="mb-2">
              <Text className="text-2xl font-bold text-gray-900 mb-1">
                My Listings
              </Text>
              <Text className="text-sm text-gray-500">
                Manage all your business listings
              </Text>
            </View>

            {/* Search Bar */}
            <View className="relative mb-4">
              <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
                <Icon name="magnify" size={20} color="#9ca3af" />
              </View>
              <TextInput
                placeholder="Search by business name..."
                value={searchTerm}
                onChangeText={setSearchTerm}
                className="bg-white border border-gray-200 rounded-lg pl-10 pr-10 py-2.5 text-gray-900"
                placeholderTextColor="#9ca3af"
              />
              {searchTerm.length > 0 && (
                <TouchableOpacity
                  onPress={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 z-10"
                  style={{ transform: [{ translateY: -10 }] }}
                >
                  <Icon name="close-circle" size={20} color="#9ca3af" />
                </TouchableOpacity>
              )}
            </View>

            {/* Count Badge and Add Button */}
            <View className="flex-row items-center justify-between mb-4">
              <View className="bg-[#1c4233] px-3 py-1 rounded-full">
                <Text className="text-white text-xs font-medium">
                  {searchTerm ? filteredBusinesses.length : businesses.length}{' '}
                  {searchTerm 
                    ? filteredBusinesses.length === 1 ? 'Listing' : 'Listings'
                    : businesses.length === 1 ? 'Listing' : 'Listings'}
                </Text>
              </View>
              <TouchableOpacity
                onPress={handleAddListing}
                className="flex-row items-center bg-[#1c4233] px-4 py-2 rounded-lg"
              >
                <Icon name="plus-circle" size={18} color="#ffffff" />
                <Text className="text-white font-semibold ml-1 text-sm">
                  Add Listing
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        ListEmptyComponent={
          filteredBusinesses.length === 0 && searchTerm ? (
            <View className="px-4 items-center pb-8">
              <View className="bg-white rounded-2xl p-8 items-center w-full">
                <View className="w-16 h-16 bg-gray-100 rounded-full items-center justify-center mb-4">
                  <Icon name="magnify" size={32} color="#9ca3af" />
                </View>
                <Text className="text-xl font-semibold text-gray-900 mb-2">
                  No listings found
                </Text>
                <Text className="text-gray-600 mb-4 text-center">
                  Try adjusting your search criteria.
                </Text>
                <TouchableOpacity
                  onPress={() => setSearchTerm('')}
                  className="mt-2"
                >
                  <Text className="text-[#1c4233] font-semibold">
                    Clear search
                  </Text>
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
    </SafeAreaView>
  );
};

export default MyListingScreen;


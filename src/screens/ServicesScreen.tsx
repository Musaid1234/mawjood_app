import React, { useState, useMemo, useCallback } from 'react';
import { View, FlatList, TouchableOpacity, TextInput, RefreshControl, Alert, StatusBar } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import { Text } from '../components/common/Text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { serviceService, BusinessWithServices } from '../services/service.service';
import { ServiceCard } from '../components/dashboard/ServiceCard';
import { ServiceSkeleton } from '../components/skeletons/ServiceSkeleton';
import AddServiceModal from '../components/services/AddServiceModal';
import Toast from 'react-native-toast-message';

const ServicesScreen = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBusinessId, setSelectedBusinessId] = useState<string>('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);

  const {
    data: businesses,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery<BusinessWithServices[]>({
    queryKey: ['my-services'],
    queryFn: () => serviceService.getMyServices(),
  });

  const deleteMutation = useMutation({
    mutationFn: (serviceId: string) => serviceService.deleteService(serviceId),
    onSuccess: () => {
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Service deleted successfully!',
      });
      queryClient.invalidateQueries({ queryKey: ['my-services'] });
    },
    onError: (error: any) => {
      console.error('Delete service error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.message || 'Failed to delete service',
      });
    },
  });

  const totalServices = useMemo(
    () => businesses?.reduce((acc, b) => acc + b.services.length, 0) || 0,
    [businesses]
  );

  // Filter businesses and services based on search and filter
  const filteredBusinesses = useMemo(() => {
    if (!businesses) return [];

    return businesses
      .filter((business) => {
        if (selectedBusinessId && business.id !== selectedBusinessId) {
          return false;
        }
        return true;
      })
      .map((business) => {
        const filteredServices = business.services.filter((service) => {
          if (!searchTerm.trim()) return true;
          const searchLower = searchTerm.toLowerCase();
          return service.name.toLowerCase().includes(searchLower);
        });
        return { ...business, services: filteredServices };
      })
      .filter((business) => business.services.length > 0);
  }, [businesses, searchTerm, selectedBusinessId]);

  const filteredTotalServices = useMemo(
    () => filteredBusinesses.reduce((acc, b) => acc + b.services.length, 0),
    [filteredBusinesses]
  );

  const handleAddService = useCallback(() => {
    setEditingService(null);
    setShowAddModal(true);
  }, []);

  const handleEditService = useCallback((service: any) => {
    const business = businesses?.find(b => b.services.some(s => s.id === service.id));
    setEditingService({ ...service, businessId: business?.id });
    setShowAddModal(true);
  }, [businesses]);

  const handleCloseModal = useCallback(() => {
    setShowAddModal(false);
    setEditingService(null);
  }, []);

  const handleDeleteService = useCallback((serviceId: string) => {
    Alert.alert(
      'Delete Service',
      'Are you sure you want to delete this service? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(serviceId),
        },
      ]
    );
  }, [deleteMutation]);

  // Flatten services for FlatList - MUST be before early returns
  const allServices = useMemo(() => {
    if (!filteredBusinesses || filteredBusinesses.length === 0) return [];
    const services: Array<{ service: any; business: BusinessWithServices }> = [];
    filteredBusinesses.forEach((business) => {
      business.services.forEach((service) => {
        services.push({ service, business });
      });
    });
    return services;
  }, [filteredBusinesses]);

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
          <ServiceSkeleton count={5} />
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
            Failed to Load Services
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
        <View className="flex-1 items-center justify-center px-4 pt-6">
          <View className="bg-primary/10 rounded-full p-6 mb-4">
            <Icon name="briefcase-outline" size={48} color="#1c4233" />
          </View>
          <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">
            No Services Yet
          </Text>
          <Text className="text-gray-600 mb-6 text-center">
            Start by adding services to your businesses. Services help customers know what you offer.
          </Text>
          <TouchableOpacity
            onPress={handleAddService}
            className="flex-row items-center bg-[#1c4233] px-6 py-3 rounded-lg"
          >
            <Icon name="plus-circle" size={20} color="#ffffff" />
            <Text className="text-white font-semibold ml-2">
              Add Your First Service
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
        data={allServices}
        keyExtractor={(item) => item.service.id}
        renderItem={({ item }) => (
          <View className="px-4">
            <ServiceCard
              businessName={item.business.name}
              businessLogo={item.business.logo || ''}
              service={item.service}
              onDelete={handleDeleteService}
              onEdit={handleEditService}
            />
          </View>
        )}
        ListHeaderComponent={
          <View className="px-4 pt-6">
            {/* Header Section */}
            <View className="mb-2">
              <Text className="text-2xl font-bold text-gray-900 mb-1">
                My Services
              </Text>
              <Text className="text-sm text-gray-500">
                Manage all services across your {businesses.length} {businesses.length === 1 ? 'business' : 'businesses'}
              </Text>
            </View>

            {/* Count Badge and Add Button */}
            <View className="flex-row items-center justify-between mb-2">
              <View className="bg-[#1c4233] px-3 py-1 rounded-full">
                <Text className="text-white text-xs font-medium">
                  {searchTerm || selectedBusinessId ? filteredTotalServices : totalServices}{' '}
                  {searchTerm || selectedBusinessId 
                    ? filteredTotalServices === 1 ? 'Service' : 'Services'
                    : totalServices === 1 ? 'Service' : 'Services'}
                </Text>
              </View>
              <TouchableOpacity
                onPress={handleAddService}
                className="flex-row items-center bg-[#1c4233] px-4 py-2 rounded-lg"
              >
                <Icon name="plus-circle" size={18} color="#ffffff" />
                <Text className="text-white font-semibold ml-1 text-sm">
                  Add Service
                </Text>
              </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View className="relative mb-4">
              <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
                <Icon name="magnify" size={20} color="#9ca3af" />
              </View>
              <TextInput
                placeholder="Search by service name..."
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

            {/* Filter by Business */}
            {businesses.length > 1 && (
              <View className="relative mb-4">
                <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
                  <Icon name="filter" size={20} color="#9ca3af" />
                </View>
                <TouchableOpacity
                  onPress={() => {
                    Alert.alert(
                      'Filter by Business',
                      'Select a business to filter services',
                      [
                        {
                          text: 'All Businesses',
                          onPress: () => setSelectedBusinessId(''),
                          style: 'default' as const,
                        },
                        ...businesses.map((business) => ({
                          text: business.name,
                          onPress: () => setSelectedBusinessId(business.id),
                          style: 'default' as const,
                        })),
                        {
                          text: 'Cancel',
                          style: 'cancel' as const,
                        },
                      ]
                    );
                  }}
                  className="bg-white border border-gray-200 rounded-lg pl-10 pr-10 py-2.5 flex-row items-center justify-between"
                >
                  <Text className="text-gray-900">
                    {selectedBusinessId 
                      ? businesses.find(b => b.id === selectedBusinessId)?.name || 'All Businesses'
                      : 'All Businesses'}
                  </Text>
                  <Icon name="chevron-down" size={20} color="#9ca3af" />
                </TouchableOpacity>
                {selectedBusinessId && (
                  <TouchableOpacity
                    onPress={() => setSelectedBusinessId('')}
                    className="absolute right-3 top-1/2 z-10"
                    style={{ transform: [{ translateY: -10 }] }}
                  >
                    <Icon name="close-circle" size={20} color="#9ca3af" />
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          filteredBusinesses.length === 0 ? (
            <View className="px-4 items-center pb-8">
              <View className="bg-white rounded-2xl p-8 items-center w-full">
                <View className="w-16 h-16 bg-gray-100 rounded-full items-center justify-center mb-4">
                  <Icon name="magnify" size={32} color="#9ca3af" />
                </View>
                <Text className="text-xl font-semibold text-gray-900 mb-2">
                  No services found
                </Text>
                <Text className="text-gray-600 mb-4 text-center">
                  {searchTerm || selectedBusinessId
                    ? 'Try adjusting your search or filter criteria.'
                    : 'No services match your criteria.'}
                </Text>
                {(searchTerm || selectedBusinessId) && (
                  <TouchableOpacity
                    onPress={() => {
                      setSearchTerm('');
                      setSelectedBusinessId('');
                    }}
                    className="mt-2"
                  >
                    <Text className="text-[#1c4233] font-semibold">
                      Clear filters
                    </Text>
                  </TouchableOpacity>
                )}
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

      {/* Add Service Modal */}
      <AddServiceModal
        visible={showAddModal}
        onClose={handleCloseModal}
        editingService={editingService}
        businessId={editingService?.businessId}
      />
    </SafeAreaView>
  );
};

export default ServicesScreen;
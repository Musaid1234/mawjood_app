import React, { useState, useMemo, useEffect } from 'react';
import { View, ScrollView, RefreshControl, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { adminService, Business } from '../services/admin.service';
import { categoryService, Category } from '../services/category.service';
import { cityService, Country, Region, City } from '../services/city.service';
import BusinessStatsCards from '../components/admin/businesses/BusinessStatsCards';
import BusinessCard from '../components/admin/businesses/BusinessCard';
import BusinessFilters from '../components/admin/businesses/BusinessFilters';
import { Text } from '../components/common/Text';
import Toast from 'react-native-toast-message';

type TabType = 'all' | 'pending' | 'suspended' | 'approved' | 'rejected';

export default function AdminBusinessesScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const limit = 10;

  // Filter options
  const [categories, setCategories] = useState<Category[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [allRegions, setAllRegions] = useState<Region[]>([]);
  const [allCities, setAllCities] = useState<City[]>([]);
  const [loadingFilters, setLoadingFilters] = useState(true);

  // Fetch filter options
  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        setLoadingFilters(true);
        const [categoriesData, countriesData, regionsData, citiesData] = await Promise.all([
          categoryService.fetchCategories(1, 1000),
          cityService.fetchCountries(),
          cityService.fetchRegions(),
          cityService.fetchCities(),
        ]);

        // Flatten categories (include subcategories)
        const allCategories: Category[] = [];
        categoriesData.forEach((cat) => {
          allCategories.push(cat);
          if (cat.subcategories) {
            allCategories.push(...cat.subcategories);
          }
        });

        setCategories(allCategories);
        setCountries(countriesData);
        setRegions(regionsData);
        setAllRegions(regionsData);
        setCities(citiesData);
        setAllCities(citiesData);
      } catch (error: any) {
        console.error('Error fetching filter options:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to load filter options',
        });
      } finally {
        setLoadingFilters(false);
      }
    };

    fetchFilterOptions();
  }, []);

  // Update regions and cities when country changes
  useEffect(() => {
    if (selectedCountry === 'all') {
      setSelectedRegion('all');
      setSelectedCity('all');
      setRegions(allRegions);
      setCities(allCities);
    } else {
      const countryRegions = allRegions.filter((r) => r.countryId === selectedCountry);
      setRegions(countryRegions);
      const countryCities = allCities.filter((c) => {
        const cityRegion = allRegions.find((r) => r.id === c.regionId);
        return cityRegion?.countryId === selectedCountry;
      });
      setCities(countryCities);
      setSelectedRegion('all');
      setSelectedCity('all');
    }
  }, [selectedCountry, allRegions, allCities]);

  // Update cities when region changes
  useEffect(() => {
    if (selectedRegion === 'all') {
      if (selectedCountry !== 'all') {
        const countryRegions = allRegions.filter((r) => r.countryId === selectedCountry);
        const countryCities = allCities.filter((c) => {
          const cityRegion = allRegions.find((r) => r.id === c.regionId);
          return cityRegion?.countryId === selectedCountry;
        });
        setCities(countryCities);
      } else {
        setCities(allCities);
      }
      setSelectedCity('all');
    } else {
      const regionCities = allCities.filter((c) => c.regionId === selectedRegion);
      setCities(regionCities);
      setSelectedCity('all');
    }
  }, [selectedRegion, selectedCountry, allRegions, allCities]);

  // Query params
  const queryParams = useMemo(() => {
    const params: any = {
      page: currentPage,
      limit,
    };

    if (searchInput) params.search = searchInput;

    if (activeTab === 'pending') {
      // Use pending endpoint
    } else {
      const statusMap: Record<string, string> = {
        all: '',
        suspended: 'SUSPENDED',
        approved: 'APPROVED',
        rejected: 'REJECTED',
      };
      if (statusMap[activeTab]) {
        params.status = statusMap[activeTab];
      }
    }

    return params;
  }, [currentPage, searchInput, activeTab]);

  // Fetch businesses
  const {
    data: businessesData,
    isLoading: businessesLoading,
    isRefetching: businessesRefetching,
    error: businessesError,
    refetch: refetchBusinesses,
  } = useQuery<{ data: { businesses: Business[]; pagination: any } } | undefined, Error>({
    queryKey: ['adminBusinesses', activeTab, queryParams],
    queryFn: () => {
      if (activeTab === 'pending') {
        return adminService.getPendingBusinesses(queryParams);
      }
      return adminService.getAllBusinesses(queryParams);
    },
    placeholderData: (previousData) => previousData,
  });

  // Fetch stats
  const {
    data: statsData,
    isLoading: statsLoading,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ['adminDashboardStats'],
    queryFn: () => adminService.getDashboardStats(),
    placeholderData: (previousData) => previousData,
  });

  const businesses = businessesData?.data?.businesses || [];
  const pagination = businessesData?.data?.pagination;
  const stats = statsData?.data?.businessStatus || {
    pending: 0,
    approved: 0,
    suspended: 0,
    rejected: 0,
  };
  const totalBusinesses = statsData?.data?.overview?.totalBusinesses || 0;

  // Client-side filtering
  const filteredBusinesses = useMemo(() => {
    let filtered = [...businesses];

    if (selectedCategory !== 'all') {
      filtered = filtered.filter((b) => b.category?.id === selectedCategory);
    }

    if (selectedCity !== 'all') {
      filtered = filtered.filter((b) => b.city?.id === selectedCity);
    } else if (selectedRegion !== 'all') {
      filtered = filtered.filter((b) => {
        const businessRegion = (b.city as any)?.region;
        if (businessRegion?.id) {
          return businessRegion.id === selectedRegion;
        }
        const cityData = allCities.find((c) => c.id === b.city?.id);
        return cityData?.regionId === selectedRegion;
      });
    } else if (selectedCountry !== 'all') {
      filtered = filtered.filter((b) => {
        const businessRegion = (b.city as any)?.region;
        if (businessRegion?.countryId) {
          return businessRegion.countryId === selectedCountry;
        }
        const cityData = allCities.find((c) => c.id === b.city?.id);
        if (cityData?.regionId) {
          const regionData = allRegions.find((r) => r.id === cityData.regionId);
          return regionData?.countryId === selectedCountry;
        }
        return false;
      });
    }

    return filtered;
  }, [businesses, selectedCategory, selectedCity, selectedRegion, selectedCountry, allCities, allRegions]);

  // Mutations
  const approveMutation = useMutation({
    mutationFn: (businessId: string) => adminService.approveBusiness(businessId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminBusinesses'] });
      queryClient.invalidateQueries({ queryKey: ['adminDashboardStats'] });
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Business approved successfully',
      });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to approve business',
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (businessId: string) => adminService.rejectBusiness(businessId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminBusinesses'] });
      queryClient.invalidateQueries({ queryKey: ['adminDashboardStats'] });
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Business rejected successfully',
      });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to reject business',
      });
    },
  });

  const suspendMutation = useMutation({
    mutationFn: (businessId: string) => adminService.suspendBusiness(businessId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminBusinesses'] });
      queryClient.invalidateQueries({ queryKey: ['adminDashboardStats'] });
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Business suspended successfully',
      });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to suspend business',
      });
    },
  });

  const toggleVerifiedMutation = useMutation({
    mutationFn: ({ businessId, isVerified }: { businessId: string; isVerified: boolean }) =>
      adminService.toggleVerifiedStatus(businessId, isVerified),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminBusinesses'] });
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Verified status updated successfully',
      });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to update verified status',
      });
    },
  });

  const handleApprove = (businessId: string) => {
    approveMutation.mutate(businessId);
  };

  const handleReject = (businessId: string) => {
    Alert.alert(
      'Reject Business',
      'Are you sure you want to reject this business? This action will mark the business as rejected and notify the owner.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () => rejectMutation.mutate(businessId),
        },
      ]
    );
  };

  const handleSuspend = (businessId: string) => {
    Alert.alert(
      'Suspend Business',
      'Are you sure you want to suspend this business? This will hide it from public view until it\'s approved again.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Suspend',
          style: 'destructive',
          onPress: () => suspendMutation.mutate(businessId),
        },
      ]
    );
  };

  const handleToggleVerified = (businessId: string, isVerified: boolean) => {
    toggleVerifiedMutation.mutate({ businessId, isVerified });
  };

  const onRefresh = async () => {
    await Promise.all([refetchBusinesses(), refetchStats()]);
  };

  const clearFilters = () => {
    setSelectedCategory('all');
    setSelectedCountry('all');
    setSelectedRegion('all');
    setSelectedCity('all');
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedCountry !== 'all' ||
    selectedRegion !== 'all' ||
    selectedCity !== 'all';

  // Reset to page 1 when filters or tab change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchInput, selectedCategory, selectedCountry, selectedRegion, selectedCity, activeTab]);

  const tabs: Array<{ id: TabType; label: string; badge?: number }> = [
    { id: 'all', label: 'All Businesses' },
    { id: 'pending', label: 'Pending', badge: stats.pending > 0 ? stats.pending : undefined },
    { id: 'suspended', label: 'Suspended' },
    { id: 'approved', label: 'Approved' },
    { id: 'rejected', label: 'Rejected' },
  ];

  if (businessesLoading && statsLoading && businesses.length === 0) {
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
          <Text className="text-gray-600 mt-4">Loading businesses...</Text>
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
            refreshing={businessesRefetching}
            onRefresh={onRefresh}
            colors={['#1c4233']}
          />
        }
      >
        {/* Header */}
        <View className="px-4 pt-6 pb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-1">
            Businesses Management
          </Text>
          <Text className="text-sm text-gray-500">
            Manage all businesses, approvals, and suspensions
          </Text>
        </View>

        {/* Stats Cards */}
        <View className="px-4 pb-6">
          <BusinessStatsCards
            total={totalBusinesses}
            pending={stats.pending}
            approved={stats.approved}
            suspended={stats.suspended}
            rejected={stats.rejected}
          />
        </View>

        {/* Tabs */}
        <View className="px-4 pb-4">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2 border-b border-gray-200">
              {tabs.map((tab) => (
                <TouchableOpacity
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id)}
                  className={`pb-3 px-4 border-b-2 ${
                    activeTab === tab.id
                      ? 'border-[#1c4233]'
                      : 'border-transparent'
                  }`}
                >
                  <View className="flex-row items-center gap-2">
                    <Text
                      className={`text-sm font-medium ${
                        activeTab === tab.id
                          ? 'text-[#1c4233]'
                          : 'text-gray-500'
                      }`}
                    >
                      {tab.label}
                    </Text>
                    {tab.badge !== undefined && tab.badge > 0 && (
                      <View className="bg-red-500 rounded-full px-2 py-0.5 min-w-[20px] items-center justify-center">
                        <Text className="text-xs font-bold text-white">
                          {tab.badge > 99 ? '99+' : tab.badge}
                        </Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Search and Filters */}
        <View className="px-4 pb-4">
          <BusinessFilters
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedCountry={selectedCountry}
            onCountryChange={setSelectedCountry}
            selectedRegion={selectedRegion}
            onRegionChange={setSelectedRegion}
            selectedCity={selectedCity}
            onCityChange={setSelectedCity}
            categories={categories}
            countries={countries}
            regions={regions}
            cities={cities}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
            loadingFilters={loadingFilters}
          />
        </View>

        {/* Businesses List */}
        <View className="px-4">
          {businessesLoading ? (
            <View className="py-8 items-center">
              <ActivityIndicator size="large" color="#1c4233" />
            </View>
          ) : filteredBusinesses.length === 0 ? (
            <View className="bg-white rounded-lg border border-gray-200 p-8 items-center">
              <Icon name="store-off" size={48} color="#d1d5db" />
              <Text className="text-gray-500 mt-3 text-center">No businesses found</Text>
            </View>
          ) : (
            filteredBusinesses.map((business) => (
              <BusinessCard
                key={business.id}
                business={business}
                onApprove={handleApprove}
                onReject={handleReject}
                onSuspend={handleSuspend}
                onToggleVerified={handleToggleVerified}
                currentTab={activeTab}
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
                disabled={pagination.page === 1 || businessesLoading}
                className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
              >
                <Text className="text-sm font-medium text-gray-700">Previous</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                disabled={pagination.page >= pagination.totalPages || businessesLoading}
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


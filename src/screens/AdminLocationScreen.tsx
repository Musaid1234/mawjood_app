import React, { useState, useEffect } from 'react';
import { View, ScrollView, RefreshControl, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-message';
import { cityService, City, Region, Country } from '../services/city.service';
import CityModal from '../components/admin/locations/CityModal';
import RegionModal from '../components/admin/locations/RegionModal';
import CountryModal from '../components/admin/locations/CountryModal';
import LocationHeader from '../components/admin/locations/LocationHeader';
import LocationTabs from '../components/admin/locations/LocationTabs';
import CitiesTab from '../components/admin/locations/CitiesTab';
import RegionsTab from '../components/admin/locations/RegionsTab';
import CountriesTab from '../components/admin/locations/CountriesTab';

type TabType = 'cities' | 'regions' | 'countries';

export default function AdminLocationScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabType>('cities');
  const [searchInput, setSearchInput] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [selectedCountry, setSelectedCountry] = useState('all');

  // Modal states
  const [cityModalVisible, setCityModalVisible] = useState(false);
  const [regionModalVisible, setRegionModalVisible] = useState(false);
  const [countryModalVisible, setCountryModalVisible] = useState(false);
  const [editingCity, setEditingCity] = useState<City | null>(null);
  const [editingRegion, setEditingRegion] = useState<Region | null>(null);
  const [editingCountry, setEditingCountry] = useState<Country | null>(null);

  // Fetch all data
  const { data: cities = [], isLoading: citiesLoading, refetch: refetchCities } = useQuery({
    queryKey: ['cities', searchInput, selectedRegion, selectedCountry],
    queryFn: () => cityService.fetchCities(
      searchInput || undefined,
      selectedRegion !== 'all' ? selectedRegion : undefined,
      selectedCountry !== 'all' ? selectedCountry : undefined
    ),
  });

  const { data: regions = [], isLoading: regionsLoading, refetch: refetchRegions } = useQuery({
    queryKey: ['regions', selectedCountry],
    queryFn: () => cityService.fetchRegions(
      selectedCountry !== 'all' ? selectedCountry : undefined
    ),
  });

  const { data: countries = [], isLoading: countriesLoading, refetch: refetchCountries } = useQuery({
    queryKey: ['countries'],
    queryFn: () => cityService.fetchCountries(),
  });

  // Filter regions based on selected country
  const filteredRegions = selectedCountry !== 'all'
    ? regions.filter((r) => r.countryId === selectedCountry)
    : regions;

  // Calculate counts
  const getCityCounts = (city: City) => {
    const region = regions.find((r) => r.id === city.regionId);
    const country = region ? countries.find((c) => c.id === region.countryId) : null;
    return { regionName: region?.name, countryName: country?.name };
  };

  const getRegionCounts = (region: Region) => {
    const country = countries.find((c) => c.id === region.countryId);
    const citiesCount = cities.filter((c) => c.regionId === region.id).length;
    return { countryName: country?.name, citiesCount };
  };

  const getCountryCounts = (country: Country) => {
    const countryRegions = regions.filter((r) => r.countryId === country.id);
    const citiesCount = countryRegions.reduce(
      (sum, region) => sum + cities.filter((city) => city.regionId === region.id).length,
      0
    );
    return { regionsCount: countryRegions.length, citiesCount };
  };

  // Mutations
  const createCityMutation = useMutation({
    mutationFn: (data: { name: string; slug: string; regionId: string }) =>
      cityService.createCity(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cities'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'City created successfully' });
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to create city' });
    },
  });

  const updateCityMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { name: string; slug: string; regionId: string } }) =>
      cityService.updateCity(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cities'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'City updated successfully' });
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to update city' });
    },
  });

  const deleteCityMutation = useMutation({
    mutationFn: (id: string) => cityService.deleteCity(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cities'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'City deleted successfully' });
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to delete city' });
    },
  });

  const createRegionMutation = useMutation({
    mutationFn: (data: { name: string; slug: string; countryId: string }) =>
      cityService.createRegion(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['regions'] });
      queryClient.invalidateQueries({ queryKey: ['cities'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'State created successfully' });
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to create state' });
    },
  });

  const updateRegionMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { name: string; slug: string; countryId: string } }) =>
      cityService.updateRegion(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['regions'] });
      queryClient.invalidateQueries({ queryKey: ['cities'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'State updated successfully' });
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to update state' });
    },
  });

  const deleteRegionMutation = useMutation({
    mutationFn: (id: string) => cityService.deleteRegion(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['regions'] });
      queryClient.invalidateQueries({ queryKey: ['cities'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'State deleted successfully' });
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to delete state' });
    },
  });

  const createCountryMutation = useMutation({
    mutationFn: (data: { name: string; slug: string; code?: string }) =>
      cityService.createCountry(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['countries'] });
      queryClient.invalidateQueries({ queryKey: ['regions'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'Country created successfully' });
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to create country' });
    },
  });

  const updateCountryMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { name: string; slug: string; code?: string } }) =>
      cityService.updateCountry(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['countries'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'Country updated successfully' });
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to update country' });
    },
  });

  const deleteCountryMutation = useMutation({
    mutationFn: (id: string) => cityService.deleteCountry(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['countries'] });
      queryClient.invalidateQueries({ queryKey: ['regions'] });
      queryClient.invalidateQueries({ queryKey: ['cities'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'Country deleted successfully' });
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to delete country' });
    },
  });

  // Handlers
  const handleCreateCity = () => {
    setEditingCity(null);
    setCityModalVisible(true);
  };

  const handleEditCity = (city: City) => {
    setEditingCity(city);
    setCityModalVisible(true);
  };

  const handleDeleteCity = (id: string) => {
    Alert.alert('Delete City', 'Are you sure you want to delete this city?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteCityMutation.mutate(id) },
    ]);
  };

  const handleSaveCity = async (data: { name: string; slug: string; regionId: string }) => {
    if (editingCity) {
      await updateCityMutation.mutateAsync({ id: editingCity.id, data });
    } else {
      await createCityMutation.mutateAsync(data);
    }
    setCityModalVisible(false);
    setEditingCity(null);
  };

  const handleCreateRegion = () => {
    if (countries.length === 0) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Please create a country before adding states.' });
      return;
    }
    setEditingRegion(null);
    setRegionModalVisible(true);
  };

  const handleEditRegion = (region: Region) => {
    setEditingRegion(region);
    setRegionModalVisible(true);
  };

  const handleDeleteRegion = (id: string) => {
    const citiesInRegion = cities.filter((c) => c.regionId === id).length;
    if (citiesInRegion > 0) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: `This state has ${citiesInRegion} cities. Please delete or reassign them first.`,
      });
      return;
    }
    Alert.alert('Delete State', 'Are you sure you want to delete this state?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteRegionMutation.mutate(id) },
    ]);
  };

  const handleSaveRegion = async (data: { name: string; slug: string; countryId: string }) => {
    if (editingRegion) {
      await updateRegionMutation.mutateAsync({ id: editingRegion.id, data });
    } else {
      await createRegionMutation.mutateAsync(data);
    }
    setRegionModalVisible(false);
    setEditingRegion(null);
  };

  const handleCreateCountry = () => {
    setEditingCountry(null);
    setCountryModalVisible(true);
  };

  const handleEditCountry = (country: Country) => {
    setEditingCountry(country);
    setCountryModalVisible(true);
  };

  const handleDeleteCountry = (id: string) => {
    const regionsInCountry = regions.filter((r) => r.countryId === id).length;
    if (regionsInCountry > 0) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: `This country has ${regionsInCountry} states. Please delete or reassign them first.`,
      });
      return;
    }
    Alert.alert('Delete Country', 'Are you sure you want to delete this country?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteCountryMutation.mutate(id) },
    ]);
  };

  const handleSaveCountry = async (data: { name: string; slug: string; code?: string }) => {
    if (editingCountry) {
      await updateCountryMutation.mutateAsync({ id: editingCountry.id, data });
    } else {
      await createCountryMutation.mutateAsync(data);
    }
    setCountryModalVisible(false);
    setEditingCountry(null);
  };

  const onRefresh = async () => {
    await Promise.all([refetchCities(), refetchRegions(), refetchCountries()]);
  };

  const isLoading = citiesLoading || regionsLoading || countriesLoading;

  useEffect(() => {
    if (activeTab !== 'cities') {
      setSearchInput('');
      setSelectedRegion('all');
      setSelectedCountry('all');
    }
  }, [activeTab]);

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
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} colors={['#1c4233']} />}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <LocationHeader />

        <LocationTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          citiesCount={cities.length}
          regionsCount={regions.length}
          countriesCount={countries.length}
        />

        {activeTab === 'cities' && (
          <CitiesTab
            cities={cities}
            regions={regions}
            countries={countries}
            searchInput={searchInput}
            selectedRegion={selectedRegion}
            selectedCountry={selectedCountry}
            filteredRegions={filteredRegions}
            isLoading={citiesLoading}
            onSearchChange={setSearchInput}
            onRegionChange={setSelectedRegion}
            onCountryChange={setSelectedCountry}
            onCreateCity={handleCreateCity}
            onEditCity={handleEditCity}
            onDeleteCity={handleDeleteCity}
            getCityCounts={getCityCounts}
          />
        )}

        {activeTab === 'regions' && (
          <RegionsTab
            regions={regions}
            countries={countries}
            cities={cities}
            selectedCountry={selectedCountry}
            filteredRegions={filteredRegions}
            isLoading={regionsLoading}
            onCountryChange={setSelectedCountry}
            onCreateRegion={handleCreateRegion}
            onEditRegion={handleEditRegion}
            onDeleteRegion={handleDeleteRegion}
            getRegionCounts={getRegionCounts}
          />
        )}

        {activeTab === 'countries' && (
          <CountriesTab
            countries={countries}
            regions={regions}
            cities={cities}
            isLoading={countriesLoading}
            onCreateCountry={handleCreateCountry}
            onEditCountry={handleEditCountry}
            onDeleteCountry={handleDeleteCountry}
            getCountryCounts={getCountryCounts}
          />
        )}
      </ScrollView>

      {/* Modals */}
      <CityModal
        visible={cityModalVisible}
        onClose={() => {
          setCityModalVisible(false);
          setEditingCity(null);
        }}
        city={editingCity}
        regions={filteredRegions}
        onSave={handleSaveCity}
      />

      <RegionModal
        visible={regionModalVisible}
        onClose={() => {
          setRegionModalVisible(false);
          setEditingRegion(null);
        }}
        region={editingRegion}
        countries={countries}
        defaultCountryId={selectedCountry !== 'all' ? selectedCountry : undefined}
        onSave={handleSaveRegion}
      />

      <CountryModal
        visible={countryModalVisible}
        onClose={() => {
          setCountryModalVisible(false);
          setEditingCountry(null);
        }}
        country={editingCountry}
        onSave={handleSaveCountry}
      />
    </SafeAreaView>
  );
}

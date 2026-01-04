import React, { useState, useEffect, useMemo, useRef } from 'react';
import { View, TouchableOpacity, Modal, FlatList, TextInput, ActivityIndicator, Alert, Linking } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useCityStore } from '../../store/cityStore';
import { cityService, City, Region, Country } from '../../services/city.service';
import { detectLocation, requestLocationPermission } from '../../utils/locationUtils';

interface CitySelectorProps {
  visible: boolean;
  onClose: () => void;
}

type LocationTab = 'city' | 'region' | 'country';

export const CitySelector = ({ visible, onClose }: CitySelectorProps) => {
  const {
    cities,
    regions,
    countries,
    selectedCity,
    selectedLocation,
    loading,
    loadingRegions,
    loadingCountries,
    fetchCities,
    fetchRegions,
    fetchCountries,
    setSelectedCity,
    setSelectedLocation,
  } = useCityStore();

  const [locationTab, setLocationTab] = useState<LocationTab>('city');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<City[]>([]);
  const [locationDetecting, setLocationDetecting] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Fetch data when modal opens
  useEffect(() => {
    if (visible) {
      if (cities.length === 0 && !loading) {
        fetchCities().catch(console.error);
      }
      if (regions.length === 0 && !loadingRegions) {
        fetchRegions().catch(console.error);
      }
      if (countries.length === 0 && !loadingCountries) {
        fetchCountries().catch(console.error);
      }
    }
  }, [visible, cities.length, regions.length, countries.length, loading, loadingRegions, loadingCountries]);

  // Reset search when tab changes
  useEffect(() => {
    if (visible) {
      setSearchQuery('');
      setSearchResults([]);
    }
  }, [locationTab, visible]);

  // Set tab based on selected location
  useEffect(() => {
    if (!visible) {
      if (selectedLocation?.type === 'region') {
        setLocationTab('region');
      } else if (selectedLocation?.type === 'country') {
        setLocationTab('country');
      } else {
        setLocationTab('city');
      }
    }
  }, [selectedLocation, visible]);

  // Search functionality for cities
  useEffect(() => {
    if (!visible || locationTab !== 'city' || searchQuery.trim().length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }

    const fetchCitySearch = async () => {
      try {
        setSearchLoading(true);
        const result = await cityService.unifiedSearch(searchQuery.trim());
        setSearchResults(result.cities);
      } catch (error) {
        console.error('City unified search error:', error);
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    };

    const debounceTimer = setTimeout(fetchCitySearch, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery, visible, locationTab]);

  const handleDetectLocation = async () => {
    // Request location permissions first
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      setLocationError('Location permission denied. Please allow location access or select manually.');
      Alert.alert(
        'Location Permission',
        'Please enable location permissions in your device settings to use this feature.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]
      );
      return;
    }

    setLocationDetecting(true);
    setLocationError(null);

    // Use the utility function to detect location
    const success = await detectLocation((error) => {
      setLocationError(error);
    });

    setLocationDetecting(false);

    // If location was successfully detected, close the modal
    if (success) {
      setSearchQuery('');
      onClose();
    }
  };

  const handleCityClick = (cityId: string) => {
    const city = cities.find((c) => c.id === cityId) || searchResults.find((c) => c.id === cityId);
    if (city) {
      setSelectedCity(city);
      setSelectedLocation({
        type: 'city',
        slug: city.slug,
        name: city.name,
        id: city.id,
        regionId: city.regionId,
      });
    }
    setSearchQuery('');
    setSearchResults([]);
    onClose();
  };

  const handleRegionClick = (region: Region) => {
    setSelectedLocation({
      type: 'region',
      slug: region.slug,
      name: region.name,
      id: region.id,
    });
    setSearchQuery('');
    setSearchResults([]);
    onClose();
  };

  const handleCountryClick = (country: Country) => {
    setSelectedLocation({
      type: 'country',
      slug: country.slug,
      name: country.name,
      id: country.id,
    });
    setSearchQuery('');
    setSearchResults([]);
    onClose();
  };

  const getSelectedLocationName = () => {
    if (selectedLocation) return selectedLocation.name;
    if (selectedCity) return selectedCity.name;
    return '';
  };

  const displayCities = searchQuery.trim().length >= 2 ? searchResults : cities;

  const filteredRegions = useMemo(() => {
    if (!regions.length) return [];
    if (!searchQuery.trim()) return regions;
    const query = searchQuery.trim().toLowerCase();
    return regions.filter(
      (region) =>
        region.name.toLowerCase().includes(query) ||
        region.country?.name?.toLowerCase().includes(query)
    );
  }, [regions, searchQuery]);

  const filteredCountries = useMemo(() => {
    if (!countries.length) return [];
    if (!searchQuery.trim()) return countries;
    const query = searchQuery.trim().toLowerCase();
    return countries.filter((country) => country.name.toLowerCase().includes(query));
  }, [countries, searchQuery]);

  const renderCityItem = ({ item }: { item: City }) => (
    <TouchableOpacity
      onPress={() => handleCityClick(item.id)}
      className={`px-4 py-4 border-b border-gray-50 ${
        selectedLocation?.type === 'city' && selectedLocation.id === item.id ? 'bg-primary/5' : ''
      }`}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1">
          <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
            <Icon name="map-marker" size={20} color="#1c4233" />
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-base font-semibold text-gray-800">
              {item.name}
            </Text>
            {item.region?.name && (
              <Text className="text-xs text-gray-500 mt-0.5">
                {item.region.name}
                {item.region.country?.name ? ` • ${item.region.country.name}` : ''}
              </Text>
            )}
          </View>
        </View>
        {selectedLocation?.type === 'city' && selectedLocation.id === item.id && (
          <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
            <Icon name="check" size={16} color="#ffffff" />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderRegionItem = ({ item }: { item: Region }) => (
    <TouchableOpacity
      onPress={() => handleRegionClick(item)}
      className={`px-4 py-4 border-b border-gray-50 ${
        selectedLocation?.type === 'region' && selectedLocation.id === item.id ? 'bg-primary/5' : ''
      }`}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1">
          <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
            <Icon name="map-marker" size={20} color="#1c4233" />
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-base font-semibold text-gray-800">
              {item.name}
            </Text>
            {item.country?.name && (
              <Text className="text-xs text-gray-500 mt-0.5">
                {item.country.name}
              </Text>
            )}
          </View>
        </View>
        {selectedLocation?.type === 'region' && selectedLocation.id === item.id && (
          <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
            <Icon name="check" size={16} color="#ffffff" />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderCountryItem = ({ item }: { item: Country }) => (
    <TouchableOpacity
      onPress={() => handleCountryClick(item)}
      className={`px-4 py-4 border-b border-gray-50 ${
        selectedLocation?.type === 'country' && selectedLocation.id === item.id ? 'bg-primary/5' : ''
      }`}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1">
          <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
            <Icon name="map-marker" size={20} color="#1c4233" />
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-base font-semibold text-gray-800">
              {item.name}
            </Text>
          </View>
        </View>
        {selectedLocation?.type === 'country' && selectedLocation.id === item.id && (
          <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
            <Icon name="check" size={16} color="#ffffff" />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[85%]">
          {/* Header */}
          <View className="flex-row justify-between items-center p-4 border-b border-gray-200">
            <View className="flex-1">
              <Text className="text-xl font-bold text-gray-800">Select Location</Text>
              <Text className="text-sm text-gray-500 mt-0.5">
                {getSelectedLocationName() || 'Choose your location'}
              </Text>
            </View>
            <TouchableOpacity 
              onPress={onClose}
              className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center"
            >
              <Icon name="close" size={24} color="#1a1a1a" />
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View className="px-4 pt-4">
            <View className="flex-row gap-2">
              {(['city', 'region', 'country'] as const).map((tab) => (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setLocationTab(tab)}
                  className={`px-4 py-2 rounded-full border ${
                    locationTab === tab
                      ? 'bg-primary border-primary'
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      locationTab === tab ? 'text-white' : 'text-gray-600'
                    }`}
                  >
                    {tab === 'city'
                      ? 'Cities'
                      : tab === 'region'
                      ? 'States'
                      : 'Countries'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Search Bar and Detect Location */}
          <View className="px-4 py-3 border-b border-gray-100 space-y-3">
            <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-0">
              <Icon name="magnify" size={20} color="#666666" />
              <TextInput
                placeholder={
                  locationTab === 'city'
                    ? 'Search city'
                    : locationTab === 'region'
                    ? 'Search state'
                    : 'Search country'
                }
                placeholderTextColor="#999999"
                value={searchQuery}
                onChangeText={setSearchQuery}
                className="flex-1 ml-2 text-base text-gray-800"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Icon name="close-circle" size={18} color="#999999" />
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity
              onPress={handleDetectLocation}
              disabled={locationDetecting}
              className="flex-row items-center justify-center gap-2 px-4 py-2 bg-primary/10 rounded-lg"
            >
              {locationDetecting ? (
                <>
                  <ActivityIndicator size="small" color="#1c4233" />
                  <Text className="text-sm font-medium text-primary">Detecting location...</Text>
                </>
              ) : (
                <>
                  <Icon name="crosshairs-gps" size={18} color="#1c4233" />
                  <Text className="text-sm font-medium text-primary">Detect my location</Text>
                </>
              )}
            </TouchableOpacity>
            {locationError && (
              <View className="rounded-md bg-red-50 p-2">
                <Text className="text-xs text-red-800">{locationError}</Text>
              </View>
            )}
          </View>

          {/* List */}
          {locationTab === 'city' ? (
            <FlatList
              data={displayCities}
              keyExtractor={(item) => item.id}
              renderItem={renderCityItem}
              ListEmptyComponent={
                <View className="py-12 items-center">
                  <Icon name="map-marker-off" size={48} color="#cccccc" />
                  <Text className="text-gray-500 mt-3">
                    {searchLoading
                      ? 'Searching...'
                      : searchQuery.trim().length >= 2
                      ? 'No cities match your search'
                      : 'No cities available'}
                  </Text>
                </View>
              }
              ListFooterComponent={
                loading ? (
                  <View className="py-4 items-center">
                    <ActivityIndicator size="small" color="#1c4233" />
                  </View>
                ) : null
              }
            />
          ) : locationTab === 'region' ? (
            <FlatList
              data={filteredRegions}
              keyExtractor={(item) => item.id}
              renderItem={renderRegionItem}
              ListEmptyComponent={
                <View className="py-12 items-center">
                  <Icon name="map-marker-off" size={48} color="#cccccc" />
                  <Text className="text-gray-500 mt-3">
                    {searchQuery.trim().length >= 2
                      ? 'No states match your search'
                      : 'No states available'}
                  </Text>
                </View>
              }
              ListFooterComponent={
                loadingRegions ? (
                  <View className="py-4 items-center">
                    <ActivityIndicator size="small" color="#1c4233" />
                  </View>
                ) : null
              }
            />
          ) : (
            <FlatList
              data={filteredCountries}
              keyExtractor={(item) => item.id}
              renderItem={renderCountryItem}
              ListEmptyComponent={
                <View className="py-12 items-center">
                  <Icon name="map-marker-off" size={48} color="#cccccc" />
                  <Text className="text-gray-500 mt-3">
                    {searchQuery.trim().length >= 2
                      ? 'No countries match your search'
                      : 'No countries available'}
                  </Text>
                </View>
              }
              ListFooterComponent={
                loadingCountries ? (
                  <View className="py-4 items-center">
                    <ActivityIndicator size="small" color="#1c4233" />
                  </View>
                ) : null
              }
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

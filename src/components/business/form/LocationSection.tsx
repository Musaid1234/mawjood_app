import React, { useState, useEffect } from 'react';
import { View, TextInput, TouchableOpacity, Modal, FlatList, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { BusinessFormData, BusinessFormErrors } from '../BusinessForm';
import { useQuery } from '@tanstack/react-query';
import { cityService, Country, Region, City } from '../../../services/city.service';

interface LocationSectionProps {
  values: BusinessFormData;
  errors: BusinessFormErrors;
  touched: { [key: string]: boolean };
  setFieldValue: (field: string, value: any) => void;
  setFieldError: (field: string, error: string | undefined) => void;
  handleBlur: (field: string) => void;
}

interface LocationDropdownProps {
  label: string;
  placeholder: string;
  value: string;
  options: Array<{ id: string; name: string }>;
  onSelect: (id: string) => void;
  error?: string;
  disabled?: boolean;
  isLoading?: boolean;
}

const LocationDropdown: React.FC<LocationDropdownProps> = ({
  label,
  placeholder,
  value,
  options,
  onSelect,
  error,
  disabled,
  isLoading,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOptions = options.filter(
    (opt) => !searchQuery || opt.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedOption = options.find((opt) => opt.id === value);

  return (
    <View>
      <Text className="text-sm font-medium text-gray-700 mb-2">
        {label} <Text className="text-red-500">*</Text>
      </Text>
      <TouchableOpacity
        onPress={() => !disabled && setIsOpen(true)}
        disabled={disabled}
        className={`px-4 py-3 border rounded-lg flex-row items-center justify-between ${
          error ? 'border-red-500' : 'border-gray-300'
        } ${disabled ? 'bg-gray-100' : 'bg-white'}`}
        style={{
          borderColor: error ? '#ef4444' : '#d1d5db',
          backgroundColor: disabled ? '#f3f4f6' : '#fff',
        }}
      >
        <Text className={selectedOption ? 'text-gray-900' : 'text-gray-500'}>
          {isLoading ? 'Loading...' : selectedOption ? selectedOption.name : placeholder}
        </Text>
        <Icon name="chevron-down" size={20} color="#6b7280" />
      </TouchableOpacity>
      {error && <Text className="mt-1 text-sm text-red-600">{error}</Text>}

      <Modal
        visible={isOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsOpen(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[70%]">
            <View className="p-4 border-b border-gray-200">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-lg font-bold text-gray-900">{label}</Text>
                <TouchableOpacity onPress={() => setIsOpen(false)}>
                  <Icon name="close" size={24} color="#6b7280" />
                </TouchableOpacity>
              </View>
              <View className="flex-row items-center bg-gray-100 rounded-lg px-3">
                <Icon name="magnify" size={20} color="#9ca3af" />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search..."
                  placeholderTextColor="#9ca3af"
                  className="flex-1 py-2 px-2 text-gray-900"
                />
              </View>
            </View>
            <FlatList
              data={filteredOptions}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    onSelect(item.id);
                    setIsOpen(false);
                    setSearchQuery('');
                  }}
                  className={`p-3 border-b border-gray-100 ${
                    value === item.id ? 'bg-[#1c4233]/10' : 'bg-white'
                  }`}
                  style={{
                    backgroundColor: value === item.id ? 'rgba(28, 66, 51, 0.1)' : '#fff',
                  }}
                >
                  <Text className={value === item.id ? 'font-semibold text-[#1c4233]' : 'text-gray-900'}>
                    {item.name}
                  </Text>
                </TouchableOpacity>
              )}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const LocationSection: React.FC<LocationSectionProps> = ({
  values,
  errors,
  touched,
  setFieldValue,
  setFieldError,
  handleBlur,
}) => {
  const [showCoordinates, setShowCoordinates] = useState(false);

  const { data: countries, isLoading: isCountriesLoading } = useQuery({
    queryKey: ['countries'],
    queryFn: () => cityService.fetchCountries(),
  });

  // Fetch city details when cityId is set (for edit mode) to get regionId
  const { data: cityData } = useQuery({
    queryKey: ['city', values.cityId],
    queryFn: () => cityService.fetchCityById(values.cityId),
    enabled: !!values.cityId && !values.regionId, // Only fetch if regionId is not already set
  });

  // When we have cityData with regionId, we need to find the region to get countryId
  // Fetch all regions (without country filter) to find the matching region
  const targetRegionId = values.regionId || cityData?.regionId;
  const { data: allRegions } = useQuery({
    queryKey: ['regions-all'],
    queryFn: () => cityService.fetchRegions(), // Fetch without country filter
    enabled: !!targetRegionId && !values.countryId, // Only fetch if we need to find countryId
  });

  // Find the region data from all regions
  const regionData = allRegions?.find(r => r.id === targetRegionId);

  const { data: regions, isLoading: isRegionsLoading } = useQuery({
    queryKey: ['regions', values.countryId],
    queryFn: () => cityService.fetchRegions(values.countryId),
    enabled: !!values.countryId,
  });

  const { data: cities, isLoading: isCitiesLoading } = useQuery({
    queryKey: ['cities', values.regionId || targetRegionId],
    queryFn: () => cityService.fetchCities(undefined, values.regionId || targetRegionId),
    enabled: !!(values.regionId || targetRegionId),
  });

  // Auto-populate regionId and countryId when cityId is set (edit mode)
  useEffect(() => {
    if (cityData?.regionId && !values.regionId) {
      setFieldValue('regionId', cityData.regionId);
    }
  }, [cityData?.regionId, values.regionId, setFieldValue]);

  useEffect(() => {
    if (regionData?.countryId && !values.countryId) {
      setFieldValue('countryId', regionData.countryId);
    }
  }, [regionData?.countryId, values.countryId, setFieldValue]);

  const handleCountrySelect = (countryId: string) => {
    setFieldError('countryId', undefined);
    setFieldValue('countryId', countryId);
    setFieldValue('regionId', '');
    setFieldValue('cityId', '');
    setFieldError('regionId', undefined);
    setFieldError('cityId', undefined);
    handleBlur('countryId');
  };

  const handleRegionSelect = (regionId: string) => {
    setFieldError('regionId', undefined);
    setFieldValue('regionId', regionId);
    setFieldValue('cityId', '');
    setFieldError('cityId', undefined);
    handleBlur('regionId');
  };

  const handleCitySelect = (cityId: string) => {
    setFieldError('cityId', undefined);
    setFieldValue('cityId', cityId);
    handleBlur('cityId');
  };

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      <View className="flex-row items-center gap-3 mb-4">
        <View className="p-2 bg-green-50 rounded-lg">
          <Icon name="map-marker-outline" size={20} color="#16a34a" />
        </View>
        <Text className="text-xl font-bold text-gray-900">Location</Text>
      </View>

      <View className="space-y-4">
        {/* Address */}
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Address <Text className="text-red-500">*</Text>
          </Text>
          <TextInput
            value={values.address}
            onChangeText={(text) => setFieldValue('address', text)}
            onBlur={() => handleBlur('address')}
            placeholder="e.g. 202 Near house# market"
            placeholderTextColor="#9ca3af"
            className={`w-full px-4 py-3 border rounded-lg ${
              touched.address && errors.address ? 'border-red-500' : 'border-gray-300'
            }`}
            style={{
              borderColor: touched.address && errors.address ? '#ef4444' : '#d1d5db',
              backgroundColor: '#fff',
            }}
          />
          {touched.address && errors.address && (
            <Text className="mt-1 text-sm text-red-600">{errors.address}</Text>
          )}
        </View>

        {/* Country, Region, City */}
        <View className="space-y-4">
          <LocationDropdown
            label="Country"
            placeholder="Select Country"
            value={values.countryId}
            options={countries || []}
            onSelect={handleCountrySelect}
            error={touched.countryId && errors.countryId ? errors.countryId : undefined}
            isLoading={isCountriesLoading}
          />

          <LocationDropdown
            label="Region / State"
            placeholder={!values.countryId ? 'Select a country first' : 'Select State'}
            value={values.regionId}
            options={regions || []}
            onSelect={handleRegionSelect}
            error={touched.regionId && errors.regionId ? errors.regionId : undefined}
            disabled={!values.countryId || (regions || []).length === 0}
            isLoading={isRegionsLoading}
          />

          <LocationDropdown
            label="City"
            placeholder={!values.regionId ? 'Select a state first' : 'Select City'}
            value={values.cityId}
            options={cities || []}
            onSelect={handleCitySelect}
            error={touched.cityId && errors.cityId ? errors.cityId : undefined}
            disabled={!values.regionId || (cities || []).length === 0}
            isLoading={isCitiesLoading}
          />
        </View>

        {/* Coordinates Toggle */}
        <TouchableOpacity
          onPress={() => setShowCoordinates(!showCoordinates)}
          className="flex-row items-center gap-2 py-2"
        >
          <Icon
            name={showCoordinates ? 'chevron-up' : 'chevron-down'}
            size={20}
            color="#1c4233"
          />
          <Text className="text-sm font-medium text-[#1c4233]">Add GPS Coordinates (Optional)</Text>
        </TouchableOpacity>

        {/* Coordinates Fields */}
        {showCoordinates && (
          <View className="pt-4 border-t border-gray-200 space-y-4">
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">Latitude</Text>
              <TextInput
                value={values.latitude}
                onChangeText={(text) => setFieldValue('latitude', text)}
                onBlur={() => handleBlur('latitude')}
                placeholder="24.7136"
                placeholderTextColor="#9ca3af"
                keyboardType="decimal-pad"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                style={{ backgroundColor: '#fff' }}
              />
            </View>

            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">Longitude</Text>
              <TextInput
                value={values.longitude}
                onChangeText={(text) => setFieldValue('longitude', text)}
                onBlur={() => handleBlur('longitude')}
                placeholder="46.6753"
                placeholderTextColor="#9ca3af"
                keyboardType="decimal-pad"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                style={{ backgroundColor: '#fff' }}
              />
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

export default LocationSection;


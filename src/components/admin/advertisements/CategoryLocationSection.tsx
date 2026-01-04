import React from 'react';
import { View, TextInput, TouchableOpacity, ScrollView, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Category } from '../../../services/category.service';
import { Region, Country, City } from '../../../services/city.service';
import { LocationType } from './AdvertisementFormModal';

interface CategoryLocationSectionProps {
  categoryId: string;
  onCategoryIdChange: (value: string) => void;
  locationType: LocationType;
  onLocationTypeChange: (value: LocationType) => void;
  selectedCountryId: string;
  onSelectedCountryIdChange: (value: string) => void;
  selectedRegionId: string;
  onSelectedRegionIdChange: (value: string) => void;
  selectedCityId: string;
  onSelectedCityIdChange: (value: string) => void;
  categorySearch: string;
  onCategorySearchChange: (value: string) => void;
  countrySearch: string;
  onCountrySearchChange: (value: string) => void;
  regionSearch: string;
  onRegionSearchChange: (value: string) => void;
  citySearch: string;
  onCitySearchChange: (value: string) => void;
  filteredCategories: Category[];
  filteredCountries: Country[];
  filteredRegions: Region[];
  filteredCities: City[];
  availableRegions: Region[];
  loadingData: boolean;
  submitting: boolean;
  locationError?: string;
}

export default function CategoryLocationSection({
  categoryId,
  onCategoryIdChange,
  locationType,
  onLocationTypeChange,
  selectedCountryId,
  onSelectedCountryIdChange,
  selectedRegionId,
  onSelectedRegionIdChange,
  selectedCityId,
  onSelectedCityIdChange,
  categorySearch,
  onCategorySearchChange,
  countrySearch,
  onCountrySearchChange,
  regionSearch,
  onRegionSearchChange,
  citySearch,
  onCitySearchChange,
  filteredCategories,
  filteredCountries,
  filteredRegions,
  filteredCities,
  availableRegions,
  loadingData,
  submitting,
  locationError,
}: CategoryLocationSectionProps) {
  const [showCategoryPicker, setShowCategoryPicker] = React.useState(false);
  const [showCountryPicker, setShowCountryPicker] = React.useState(false);
  const [showRegionPicker, setShowRegionPicker] = React.useState(false);
  const [showCityPicker, setShowCityPicker] = React.useState(false);

  const selectedCategory = filteredCategories.find((c) => c.id === categoryId);
  const selectedCountry = filteredCountries.find((c) => c.id === selectedCountryId);
  const selectedRegion = filteredRegions.find((r) => r.id === selectedRegionId);
  const selectedCity = filteredCities.find((c) => c.id === selectedCityId);

  const handleCountryChange = (value: string) => {
    onSelectedCountryIdChange(value);
    onSelectedRegionIdChange('');
    onSelectedCityIdChange('');
    onCountrySearchChange('');
  };

  const handleRegionChange = (value: string) => {
    onSelectedRegionIdChange(value);
    onSelectedCityIdChange('');
    onRegionSearchChange('');
  };

  const handleCityChange = (value: string) => {
    onSelectedCityIdChange(value);
    onCitySearchChange('');
  };

  const SearchablePicker = ({
    visible,
    onClose,
    title,
    searchValue,
    onSearchChange,
    items,
    selectedValue,
    onSelect,
    placeholder,
  }: {
    visible: boolean;
    onClose: () => void;
    title: string;
    searchValue: string;
    onSearchChange: (value: string) => void;
    items: Array<{ id: string; name: string }>;
    selectedValue: string;
    onSelect: (value: string) => void;
    placeholder: string;
  }) => (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[80%]">
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <Text className="text-lg font-bold text-gray-900">{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>
          <View className="p-4 border-b border-gray-200">
            <TextInput
              className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
              placeholder={`Search ${title.toLowerCase()}...`}
              value={searchValue}
              onChangeText={onSearchChange}
            />
          </View>
          <ScrollView className="flex-1">
            <TouchableOpacity
              onPress={() => {
                onSelect('');
                onClose();
              }}
              className={`p-3 border-b border-gray-100 ${selectedValue === '' ? 'bg-[#1c4233]/10' : ''}`}
            >
              <Text className="font-medium text-sm text-gray-900">{placeholder}</Text>
            </TouchableOpacity>
            {items.length === 0 && !searchValue ? (
              <View className="p-4">
                <Text className="text-sm text-gray-500 text-center">No items available</Text>
              </View>
            ) : (
              items.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => {
                    onSelect(item.id);
                    onClose();
                  }}
                  className={`p-3 border-b border-gray-100 ${selectedValue === item.id ? 'bg-[#1c4233]/10' : ''}`}
                >
                  <Text className="text-sm text-gray-900">{item.name}</Text>
                </TouchableOpacity>
              ))
            )}
            {items.length === 0 && searchValue && (
              <View className="p-4">
                <Text className="text-sm text-gray-500 text-center">No results found</Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <View className="mb-4">
      <Text className="text-lg font-semibold text-gray-900 mb-2">Category & Location</Text>
      <Text className="text-sm text-gray-600 mb-4">
        Select which category this ad should appear in and where it should be displayed.
      </Text>

      <View className="space-y-4">
        {/* Category */}
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">Category (Optional)</Text>
          <TouchableOpacity
            onPress={() => setShowCategoryPicker(true)}
            disabled={loadingData || submitting}
            className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 flex-row items-center justify-between"
            style={{ opacity: loadingData || submitting ? 0.5 : 1 }}
          >
            <Text className="text-gray-900 text-sm">
              {selectedCategory ? selectedCategory.name : 'No category (show in all categories)'}
            </Text>
            <Icon name="chevron-down" size={20} color="#6b7280" />
          </TouchableOpacity>
          <Text className="text-xs text-gray-500 mt-1">
            If no category is selected, the ad will appear in all categories
          </Text>
        </View>

        {/* Location Type */}
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">Display Location</Text>
          <View className="flex-row flex-wrap gap-2">
            {(['global', 'country', 'region', 'city'] as LocationType[]).map((type) => (
              <TouchableOpacity
                key={type}
                onPress={() => onLocationTypeChange(type)}
                className={`px-4 py-2 rounded-lg ${
                  locationType === type
                    ? 'bg-[#1c4233]'
                    : 'bg-gray-100'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  locationType === type ? 'text-white' : 'text-gray-800'
                }`}>
                  {type === 'global' ? 'Global' : type === 'country' ? 'Country' : type === 'region' ? 'Region/State' : 'City'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text className="text-xs text-gray-500 mt-2">
            {locationType === 'global' && 'Advertisement will show globally across all locations'}
            {locationType === 'country' && 'Advertisement will show across the entire country'}
            {locationType === 'region' && 'Advertisement will show across the entire region/state'}
            {locationType === 'city' && 'Advertisement will show only in the selected city'}
          </Text>
        </View>

        {/* Location Dropdowns */}
        {locationType === 'country' && (
          <View>
            <Text className="text-sm font-medium text-gray-700 mb-2">Country *</Text>
            <TouchableOpacity
              onPress={() => setShowCountryPicker(true)}
              disabled={loadingData || submitting}
              className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 flex-row items-center justify-between"
              style={{ opacity: loadingData || submitting ? 0.5 : 1 }}
            >
              <Text className="text-gray-900 text-sm">
                {selectedCountry ? selectedCountry.name : 'Select a country'}
              </Text>
              <Icon name="chevron-down" size={20} color="#6b7280" />
            </TouchableOpacity>
          </View>
        )}

        {locationType === 'region' && (
          <>
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">Country *</Text>
              <TouchableOpacity
                onPress={() => setShowCountryPicker(true)}
                disabled={loadingData || submitting}
                className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 flex-row items-center justify-between"
                style={{ opacity: loadingData || submitting ? 0.5 : 1 }}
              >
                <Text className="text-gray-900 text-sm">
                  {selectedCountry ? selectedCountry.name : 'Select a country first'}
                </Text>
                <Icon name="chevron-down" size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>
            {selectedCountryId && (
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Region/State *</Text>
                <TouchableOpacity
                  onPress={() => setShowRegionPicker(true)}
                  disabled={loadingData || submitting || !selectedCountryId}
                  className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 flex-row items-center justify-between"
                  style={{ opacity: loadingData || submitting || !selectedCountryId ? 0.5 : 1 }}
                >
                  <Text className="text-gray-900 text-sm">
                    {selectedRegion ? selectedRegion.name : 'Select a region/state'}
                  </Text>
                  <Icon name="chevron-down" size={20} color="#6b7280" />
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {locationType === 'city' && (
          <>
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">Country *</Text>
              <TouchableOpacity
                onPress={() => setShowCountryPicker(true)}
                disabled={loadingData || submitting}
                className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 flex-row items-center justify-between"
                style={{ opacity: loadingData || submitting ? 0.5 : 1 }}
              >
                <Text className="text-gray-900 text-sm">
                  {selectedCountry ? selectedCountry.name : 'Select a country first'}
                </Text>
                <Icon name="chevron-down" size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>
            {selectedCountryId && (
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Region/State *</Text>
                <TouchableOpacity
                  onPress={() => setShowRegionPicker(true)}
                  disabled={loadingData || submitting || !selectedCountryId}
                  className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 flex-row items-center justify-between"
                  style={{ opacity: loadingData || submitting || !selectedCountryId ? 0.5 : 1 }}
                >
                  <Text className="text-gray-900 text-sm">
                    {selectedRegion ? selectedRegion.name : 'Select a region/state'}
                  </Text>
                  <Icon name="chevron-down" size={20} color="#6b7280" />
                </TouchableOpacity>
              </View>
            )}
            {selectedRegionId && (
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">City *</Text>
                <TouchableOpacity
                  onPress={() => setShowCityPicker(true)}
                  disabled={loadingData || submitting || !selectedRegionId}
                  className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 flex-row items-center justify-between"
                  style={{ opacity: loadingData || submitting || !selectedRegionId ? 0.5 : 1 }}
                >
                  <Text className="text-gray-900 text-sm">
                    {selectedCity ? selectedCity.name : 'Select a city'}
                  </Text>
                  <Icon name="chevron-down" size={20} color="#6b7280" />
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {locationError && (
          <Text className="text-sm text-red-600">{locationError}</Text>
        )}
      </View>

      {/* Pickers */}
      <SearchablePicker
        visible={showCategoryPicker}
        onClose={() => {
          setShowCategoryPicker(false);
          onCategorySearchChange('');
        }}
        title="Category"
        searchValue={categorySearch}
        onSearchChange={onCategorySearchChange}
        items={filteredCategories}
        selectedValue={categoryId}
        onSelect={(value) => {
          onCategoryIdChange(value);
          onCategorySearchChange('');
        }}
        placeholder="No category (show in all categories)"
      />

      <SearchablePicker
        visible={showCountryPicker}
        onClose={() => {
          setShowCountryPicker(false);
          onCountrySearchChange('');
        }}
        title="Country"
        searchValue={countrySearch}
        onSearchChange={onCountrySearchChange}
        items={filteredCountries}
        selectedValue={selectedCountryId}
        onSelect={handleCountryChange}
        placeholder="Select a country"
      />

      <SearchablePicker
        visible={showRegionPicker}
        onClose={() => {
          setShowRegionPicker(false);
          onRegionSearchChange('');
        }}
        title="Region/State"
        searchValue={regionSearch}
        onSearchChange={onRegionSearchChange}
        items={filteredRegions}
        selectedValue={selectedRegionId}
        onSelect={handleRegionChange}
        placeholder="Select a region/state"
      />

      <SearchablePicker
        visible={showCityPicker}
        onClose={() => {
          setShowCityPicker(false);
          onCitySearchChange('');
        }}
        title="City"
        searchValue={citySearch}
        onSearchChange={onCitySearchChange}
        items={filteredCities}
        selectedValue={selectedCityId}
        onSelect={handleCityChange}
        placeholder="Select a city"
      />
    </View>
  );
}


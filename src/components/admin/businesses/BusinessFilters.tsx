import React from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import CustomPicker from '../users/CustomPicker';
import { Category } from '../../../services/category.service';
import { Country, Region, City } from '../../../services/city.service';

interface BusinessFiltersProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  selectedCountry: string;
  onCountryChange: (value: string) => void;
  selectedRegion: string;
  onRegionChange: (value: string) => void;
  selectedCity: string;
  onCityChange: (value: string) => void;
  categories: Category[];
  countries: Country[];
  regions: Region[];
  cities: City[];
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  loadingFilters?: boolean;
}

export default function BusinessFilters({
  searchValue,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedCountry,
  onCountryChange,
  selectedRegion,
  onRegionChange,
  selectedCity,
  onCityChange,
  categories,
  countries,
  regions,
  cities,
  hasActiveFilters,
  onClearFilters,
  loadingFilters = false,
}: BusinessFiltersProps) {
  const categoryItems = [
    { label: 'All Categories', value: 'all' },
    ...categories.map((cat) => ({ label: cat.name, value: cat.id })),
  ];

  const countryItems = [
    { label: 'All Countries', value: 'all' },
    ...countries.map((c) => ({ label: c.name, value: c.id })),
  ];

  const regionItems = [
    { label: 'All States', value: 'all' },
    ...regions
      .filter((r) => selectedCountry === 'all' || r.countryId === selectedCountry)
      .map((r) => ({ label: r.name, value: r.id })),
  ];

  const cityItems = [
    { label: 'All Cities', value: 'all' },
    ...cities
      .filter((c) => {
        if (selectedRegion !== 'all') return c.regionId === selectedRegion;
        if (selectedCountry !== 'all') {
          const cityRegion = regions.find((r) => r.id === c.regionId);
          return cityRegion?.countryId === selectedCountry;
        }
        return true;
      })
      .map((c) => ({ label: c.name, value: c.id })),
  ];

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      {/* Search */}
      <View className="relative mb-4">
        <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
          <Icon name="magnify" size={20} color="#9ca3af" />
        </View>
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-gray-900"
          placeholder="Search by business name, owner, or location..."
          placeholderTextColor="#9ca3af"
          value={searchValue}
          onChangeText={onSearchChange}
        />
      </View>

      {/* Filters */}
      <View className="gap-3">
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Text className="text-xs text-gray-600 mb-1">Category</Text>
            <CustomPicker
              value={selectedCategory}
              onValueChange={onCategoryChange}
              placeholder="Select Category"
              items={categoryItems}
            />
          </View>

          <View className="flex-1">
            <Text className="text-xs text-gray-600 mb-1">Country</Text>
            <CustomPicker
              value={selectedCountry}
              onValueChange={onCountryChange}
              placeholder="Select Country"
              items={countryItems}
            />
          </View>
        </View>

        <View className="flex-row gap-3">
          <View className="flex-1">
            <Text className="text-xs text-gray-600 mb-1">State/Region</Text>
            <CustomPicker
              value={selectedRegion}
              onValueChange={onRegionChange}
              placeholder="Select State"
              items={regionItems}
            />
          </View>

          <View className="flex-1">
            <Text className="text-xs text-gray-600 mb-1">City</Text>
            <CustomPicker
              value={selectedCity}
              onValueChange={onCityChange}
              placeholder="Select City"
              items={cityItems}
            />
          </View>
        </View>

        {hasActiveFilters && (
          <TouchableOpacity
            onPress={onClearFilters}
            className="flex-row items-center justify-center gap-2 py-2"
          >
            <Icon name="close-circle-outline" size={18} color="#6b7280" />
            <Text className="text-sm text-gray-700">Clear Filters</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}


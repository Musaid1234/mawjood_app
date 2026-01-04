import React from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { City, Region, Country } from '../../../services/city.service';
import CityCard from './CityCard';
import CustomPicker from '../users/CustomPicker';

interface CitiesTabProps {
  cities: City[];
  regions: Region[];
  countries: Country[];
  searchInput: string;
  selectedRegion: string;
  selectedCountry: string;
  filteredRegions: Region[];
  isLoading: boolean;
  onSearchChange: (value: string) => void;
  onRegionChange: (value: string) => void;
  onCountryChange: (value: string) => void;
  onCreateCity: () => void;
  onEditCity: (city: City) => void;
  onDeleteCity: (cityId: string) => void;
  getCityCounts: (city: City) => { regionName?: string; countryName?: string };
}

export default function CitiesTab({
  cities,
  regions,
  countries,
  searchInput,
  selectedRegion,
  selectedCountry,
  filteredRegions,
  isLoading,
  onSearchChange,
  onRegionChange,
  onCountryChange,
  onCreateCity,
  onEditCity,
  onDeleteCity,
  getCityCounts,
}: CitiesTabProps) {
  return (
    <View className="px-4">
      {/* Search and Filters */}
      <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
        <View className="relative mb-3">
          <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
            <Icon name="magnify" size={20} color="#9ca3af" />
          </View>
          <TextInput
            className="bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-gray-900"
            placeholder="Search by city name..."
            placeholderTextColor="#9ca3af"
            value={searchInput}
            onChangeText={onSearchChange}
          />
        </View>
        <View className="flex-row gap-2">
          <View className="flex-1">
            <CustomPicker
              value={selectedCountry || 'all'}
              onValueChange={onCountryChange}
              placeholder="All Countries"
              items={[
                { label: 'All Countries', value: 'all' },
                ...countries.map((c) => ({ label: c.name, value: c.id })),
              ]}
            />
          </View>
          <View className="flex-1">
            <CustomPicker
              value={selectedRegion || 'all'}
              onValueChange={onRegionChange}
              placeholder="All States"
              items={[
                { label: 'All States', value: 'all' },
                ...filteredRegions.map((r) => ({ label: r.name, value: r.id })),
              ]}
            />
          </View>
        </View>
      </View>

      {/* Add Button */}
      <TouchableOpacity
        onPress={onCreateCity}
        className="bg-[#1c4233] rounded-lg px-4 py-3 mb-4 flex-row items-center justify-center"
      >
        <Icon name="plus" size={20} color="white" />
        <Text className="text-white font-medium ml-2">Add City</Text>
      </TouchableOpacity>

      {/* Cities List */}
      {isLoading ? (
        <View className="py-8 items-center">
          <ActivityIndicator size="large" color="#1c4233" />
        </View>
      ) : cities.length === 0 ? (
        <View className="bg-white rounded-lg border border-gray-200 p-8 items-center">
          <Icon name="map-marker-off" size={48} color="#d1d5db" />
          <Text className="text-gray-500 mt-3 text-center">No cities found</Text>
        </View>
      ) : (
        cities.map((city) => {
          const { regionName, countryName } = getCityCounts(city);
          return (
            <CityCard
              key={city.id}
              city={city}
              regionName={regionName}
              countryName={countryName}
              onEdit={onEditCity}
              onDelete={onDeleteCity}
            />
          );
        })
      )}
    </View>
  );
}


import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Region, Country, City } from '../../../services/city.service';
import RegionCard from './RegionCard';
import CustomPicker from '../users/CustomPicker';

interface RegionsTabProps {
  regions: Region[];
  countries: Country[];
  cities: City[];
  selectedCountry: string;
  filteredRegions: Region[];
  isLoading: boolean;
  onCountryChange: (value: string) => void;
  onCreateRegion: () => void;
  onEditRegion: (region: Region) => void;
  onDeleteRegion: (regionId: string) => void;
  getRegionCounts: (region: Region) => { countryName?: string; citiesCount: number };
}

export default function RegionsTab({
  regions,
  countries,
  cities,
  selectedCountry,
  filteredRegions,
  isLoading,
  onCountryChange,
  onCreateRegion,
  onEditRegion,
  onDeleteRegion,
  getRegionCounts,
}: RegionsTabProps) {
  return (
    <View className="px-4">
      {/* Filter */}
      <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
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

      {/* Add Button */}
      <TouchableOpacity
        onPress={onCreateRegion}
        className="bg-[#1c4233] rounded-lg px-4 py-3 mb-4 flex-row items-center justify-center"
      >
        <Icon name="plus" size={20} color="white" />
        <Text className="text-white font-medium ml-2">Add State</Text>
      </TouchableOpacity>

      {/* Regions List */}
      {isLoading ? (
        <View className="py-8 items-center">
          <ActivityIndicator size="large" color="#1c4233" />
        </View>
      ) : filteredRegions.length === 0 ? (
        <View className="bg-white rounded-lg border border-gray-200 p-8 items-center">
          <Icon name="map-off" size={48} color="#d1d5db" />
          <Text className="text-gray-500 mt-3 text-center">No states found</Text>
        </View>
      ) : (
        filteredRegions.map((region) => {
          const { countryName, citiesCount } = getRegionCounts(region);
          return (
            <RegionCard
              key={region.id}
              region={region}
              countryName={countryName}
              citiesCount={citiesCount}
              onEdit={onEditRegion}
              onDelete={onDeleteRegion}
            />
          );
        })
      )}
    </View>
  );
}


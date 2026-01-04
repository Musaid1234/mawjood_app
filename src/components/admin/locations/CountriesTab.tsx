import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Country, Region, City } from '../../../services/city.service';
import CountryCard from './CountryCard';

interface CountriesTabProps {
  countries: Country[];
  regions: Region[];
  cities: City[];
  isLoading: boolean;
  onCreateCountry: () => void;
  onEditCountry: (country: Country) => void;
  onDeleteCountry: (countryId: string) => void;
  getCountryCounts: (country: Country) => { regionsCount: number; citiesCount: number };
}

export default function CountriesTab({
  countries,
  regions,
  cities,
  isLoading,
  onCreateCountry,
  onEditCountry,
  onDeleteCountry,
  getCountryCounts,
}: CountriesTabProps) {
  return (
    <View className="px-4">
      {/* Add Button */}
      <TouchableOpacity
        onPress={onCreateCountry}
        className="bg-[#1c4233] rounded-lg px-4 py-3 mb-4 flex-row items-center justify-center"
      >
        <Icon name="plus" size={20} color="white" />
        <Text className="text-white font-medium ml-2">Add Country</Text>
      </TouchableOpacity>

      {/* Countries List */}
      {isLoading ? (
        <View className="py-8 items-center">
          <ActivityIndicator size="large" color="#1c4233" />
        </View>
      ) : countries.length === 0 ? (
        <View className="bg-white rounded-lg border border-gray-200 p-8 items-center">
          <Icon name="earth-off" size={48} color="#d1d5db" />
          <Text className="text-gray-500 mt-3 text-center">No countries found</Text>
        </View>
      ) : (
        countries.map((country) => {
          const { regionsCount, citiesCount } = getCountryCounts(country);
          return (
            <CountryCard
              key={country.id}
              country={country}
              regionsCount={regionsCount}
              citiesCount={citiesCount}
              onEdit={onEditCountry}
              onDelete={onDeleteCountry}
            />
          );
        })
      )}
    </View>
  );
}


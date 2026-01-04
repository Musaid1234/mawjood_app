import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Country } from '../../../services/city.service';

interface CountryCardProps {
  country: Country;
  regionsCount: number;
  citiesCount: number;
  onEdit: (country: Country) => void;
  onDelete: (countryId: string) => void;
}

export default function CountryCard({ country, regionsCount, citiesCount, onEdit, onDelete }: CountryCardProps) {
  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-3">
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <View className="flex-row items-center gap-2 mb-1">
            <Icon name="earth" size={18} color="#1c4233" />
            <Text className="font-semibold text-gray-900 text-base">{country.name}</Text>
          </View>
          <Text className="text-xs text-gray-500 mb-2">/{country.slug}</Text>
          {country.code && (
            <Text className="text-xs text-gray-500 mb-2">Code: {country.code}</Text>
          )}
          <View className="flex-row items-center gap-3 flex-wrap">
            <View className="flex-row items-center gap-1">
              <Icon name="map" size={12} color="#6b7280" />
              <Text className="text-xs text-gray-600">{regionsCount} states</Text>
            </View>
            <View className="flex-row items-center gap-1">
              <Icon name="map-marker-multiple" size={12} color="#6b7280" />
              <Text className="text-xs text-gray-600">{citiesCount} cities</Text>
            </View>
          </View>
        </View>
        <View className="flex-row gap-2">
          <TouchableOpacity
            onPress={() => onEdit(country)}
            className="border border-gray-200 rounded-lg px-3 py-2"
          >
            <Icon name="pencil" size={16} color="#1c4233" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onDelete(country.id)}
            className="border border-red-200 rounded-lg px-3 py-2"
          >
            <Icon name="delete" size={16} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}


import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { City } from '../../../services/city.service';

interface CityCardProps {
  city: City;
  regionName?: string;
  countryName?: string;
  onEdit: (city: City) => void;
  onDelete: (cityId: string) => void;
}

export default function CityCard({ city, regionName, countryName, onEdit, onDelete }: CityCardProps) {
  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-3">
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <View className="flex-row items-center gap-2 mb-1">
            <Icon name="map-marker" size={18} color="#1c4233" />
            <Text className="font-semibold text-gray-900 text-base">{city.name}</Text>
          </View>
          <Text className="text-xs text-gray-500 mb-2">/{city.slug}</Text>
          <View className="flex-row items-center gap-3 flex-wrap">
            {regionName && (
              <View className="flex-row items-center gap-1">
                <Icon name="map" size={12} color="#6b7280" />
                <Text className="text-xs text-gray-600">{regionName}</Text>
              </View>
            )}
            {countryName && (
              <View className="flex-row items-center gap-1">
                <Icon name="earth" size={12} color="#6b7280" />
                <Text className="text-xs text-gray-600">{countryName}</Text>
              </View>
            )}
          </View>
        </View>
        <View className="flex-row gap-2">
          <TouchableOpacity
            onPress={() => onEdit(city)}
            className="border border-gray-200 rounded-lg px-3 py-2"
          >
            <Icon name="pencil" size={16} color="#1c4233" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onDelete(city.id)}
            className="border border-red-200 rounded-lg px-3 py-2"
          >
            <Icon name="delete" size={16} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}


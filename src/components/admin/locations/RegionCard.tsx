import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Region } from '../../../services/city.service';

interface RegionCardProps {
  region: Region;
  countryName?: string;
  citiesCount: number;
  onEdit: (region: Region) => void;
  onDelete: (regionId: string) => void;
}

export default function RegionCard({ region, countryName, citiesCount, onEdit, onDelete }: RegionCardProps) {
  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-3">
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <View className="flex-row items-center gap-2 mb-1">
            <Icon name="map" size={18} color="#1c4233" />
            <Text className="font-semibold text-gray-900 text-base">{region.name}</Text>
          </View>
          <Text className="text-xs text-gray-500 mb-2">/{region.slug}</Text>
          <View className="flex-row items-center gap-3 flex-wrap">
            {countryName && (
              <View className="flex-row items-center gap-1">
                <Icon name="earth" size={12} color="#6b7280" />
                <Text className="text-xs text-gray-600">{countryName}</Text>
              </View>
            )}
            <View className="flex-row items-center gap-1">
              <Icon name="map-marker-multiple" size={12} color="#6b7280" />
              <Text className="text-xs text-gray-600">{citiesCount} cities</Text>
            </View>
          </View>
        </View>
        <View className="flex-row gap-2">
          <TouchableOpacity
            onPress={() => onEdit(region)}
            className="border border-gray-200 rounded-lg px-3 py-2"
          >
            <Icon name="pencil" size={16} color="#1c4233" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onDelete(region.id)}
            className="border border-red-200 rounded-lg px-3 py-2"
          >
            <Icon name="delete" size={16} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}


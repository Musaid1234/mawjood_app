import React from 'react';
import { View, TextInput } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import CustomPicker from '../users/CustomPicker';

interface TouristPlaceFiltersProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
}

export default function TouristPlaceFilters({
  searchValue,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
}: TouristPlaceFiltersProps) {
  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      <View className="relative mb-3">
        <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
          <Icon name="magnify" size={20} color="#9ca3af" />
        </View>
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-gray-900"
          placeholder="Search tourist places..."
          placeholderTextColor="#9ca3af"
          value={searchValue}
          onChangeText={onSearchChange}
        />
      </View>
      <View className="flex-row gap-2">
        <View className="flex-1 min-w-[140px]">
          <CustomPicker
            value={statusFilter || 'all'}
            onValueChange={onStatusFilterChange}
            placeholder="All Status"
            items={[
              { label: 'All Status', value: 'all' },
              { label: 'Active', value: 'active' },
              { label: 'Inactive', value: 'inactive' },
            ]}
          />
        </View>
      </View>
    </View>
  );
}


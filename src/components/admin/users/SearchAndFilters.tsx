import React from 'react';
import { View, TextInput } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import CustomPicker from './CustomPicker';

interface SearchAndFiltersProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  roleFilter: string;
  onRoleFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
}

export default function SearchAndFilters({
  searchValue,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  statusFilter,
  onStatusFilterChange,
}: SearchAndFiltersProps) {
  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      {/* Search */}
      <View className="relative mb-4">
        <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
          <Icon name="magnify" size={20} color="#9ca3af" />
        </View>
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-gray-900"
          placeholder="Search by name, email, or phone..."
          placeholderTextColor="#9ca3af"
          value={searchValue}
          onChangeText={onSearchChange}
        />
      </View>

      {/* Filters */}
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Text className="text-xs text-gray-600 mb-1">Role</Text>
          <CustomPicker
            value={roleFilter}
            onValueChange={onRoleFilterChange}
            placeholder="Select Role"
            items={[
              { label: 'All Roles', value: 'all' },
              { label: 'Business Owner', value: 'BUSINESS_OWNER' },
              { label: 'Admin', value: 'ADMIN' },
              { label: 'User', value: 'USER' },
            ]}
          />
        </View>

        <View className="flex-1">
          <Text className="text-xs text-gray-600 mb-1">Status</Text>
          <CustomPicker
            value={statusFilter}
            onValueChange={onStatusFilterChange}
            placeholder="Select Status"
            items={[
              { label: 'All Status', value: 'all' },
              { label: 'Active', value: 'ACTIVE' },
              { label: 'Inactive', value: 'INACTIVE' },
              { label: 'Suspended', value: 'SUSPENDED' },
            ]}
          />
        </View>
      </View>
    </View>
  );
}


import React from 'react';
import { View, TouchableOpacity, TextInput } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { EnquiryStatus } from '../../services/enquiry.service';

interface EnquiryFiltersProps {
  searchTerm: string;
  statusFilter: EnquiryStatus | 'all';
  onSearchChange: (text: string) => void;
  onStatusChange: (status: EnquiryStatus | 'all') => void;
}

export const EnquiryFilters: React.FC<EnquiryFiltersProps> = ({
  searchTerm,
  statusFilter,
  onSearchChange,
  onStatusChange,
}) => {
  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      <View className="flex-row gap-3">
        {/* Search Bar */}
        <View className="relative flex-1">
          <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
            <Icon name="magnify" size={20} color="#9ca3af" />
          </View>
          <TextInput
            placeholder="Search enquiries..."
            value={searchTerm}
            onChangeText={onSearchChange}
            className="bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-10 py-2.5 text-gray-900"
            placeholderTextColor="#9ca3af"
          />
          {searchTerm.length > 0 && (
            <TouchableOpacity
              onPress={() => onSearchChange('')}
              className="absolute right-3 top-1/2 z-10"
              style={{ transform: [{ translateY: -10 }] }}
            >
              <Icon name="close-circle" size={20} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </View>

        {/* Status Filter */}
        <TouchableOpacity
          onPress={() => onStatusChange(statusFilter)}
          className="bg-gray-50 border border-gray-200 rounded-lg pl-3 pr-3 py-2.5 flex-row items-center justify-between"
          style={{ minWidth: 140 }}
        >
          <View className="flex-row items-center">
            <Icon name="filter" size={18} color="#9ca3af" />
            <Text className="text-gray-900 ml-2 text-sm">
              {statusFilter === 'all' ? 'All Statuses' : statusFilter.replace('_', ' ')}
            </Text>
          </View>
          <Icon name="chevron-down" size={18} color="#9ca3af" />
        </TouchableOpacity>
      </View>
    </View>
  );
};


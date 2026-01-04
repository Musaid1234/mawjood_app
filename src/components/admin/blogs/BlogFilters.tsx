import React from 'react';
import { View, TextInput } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import CustomPicker from '../users/CustomPicker';
import { BlogCategory } from '../../../services/blog.service';

interface BlogFiltersProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  dateFilter: string;
  onDateFilterChange: (value: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  categories: BlogCategory[];
}

export default function BlogFilters({
  searchValue,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  dateFilter,
  onDateFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  categories,
}: BlogFiltersProps) {
  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      <View className="relative mb-3">
        <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
          <Icon name="magnify" size={20} color="#9ca3af" />
        </View>
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-gray-900"
          placeholder="Search by title or content..."
          placeholderTextColor="#9ca3af"
          value={searchValue}
          onChangeText={onSearchChange}
        />
      </View>
      <View className="flex-row gap-2 flex-wrap">
        <View className="flex-1 min-w-[140px]">
          <CustomPicker
            value={statusFilter || 'all'}
            onValueChange={onStatusFilterChange}
            placeholder="All Status"
            items={[
              { label: 'All Status', value: 'all' },
              { label: 'Published', value: 'PUBLISHED' },
              { label: 'Draft', value: 'DRAFT' },
              { label: 'Scheduled', value: 'SCHEDULED' },
            ]}
          />
        </View>
        <View className="flex-1 min-w-[140px]">
          <CustomPicker
            value={dateFilter || 'all'}
            onValueChange={onDateFilterChange}
            placeholder="All Time"
            items={[
              { label: 'All Time', value: 'all' },
              { label: 'Today', value: 'today' },
              { label: 'Last 7 Days', value: 'week' },
              { label: 'Last 30 Days', value: 'month' },
            ]}
          />
        </View>
        {categories.length > 0 && (
          <View className="flex-1 min-w-[140px]">
            <CustomPicker
              value={categoryFilter || 'all'}
              onValueChange={onCategoryFilterChange}
              placeholder="All Categories"
              items={[
                { label: 'All Categories', value: 'all' },
                ...categories.map((c) => ({ label: c.name, value: c.id })),
              ]}
            />
          </View>
        )}
      </View>
    </View>
  );
}


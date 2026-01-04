import React from 'react';
import { View, TextInput, Switch } from 'react-native';
import { Text } from '../../../common/Text';
import CustomPicker from '../../users/CustomPicker';
import { City } from '../../../../services/city.service';

interface BasicInfoSectionProps {
  title: string;
  slug: string;
  subtitle: string;
  cityId: string;
  isActive: boolean;
  cities: City[];
  selectedCityName?: string;
  onTitleChange: (value: string) => void;
  onSlugChange: (value: string) => void;
  onSubtitleChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onActiveChange: (value: boolean) => void;
  isEditMode: boolean;
  errors?: Record<string, string>;
}

export default function BasicInfoSection({
  title,
  slug,
  subtitle,
  cityId,
  isActive,
  cities,
  selectedCityName,
  onTitleChange,
  onSlugChange,
  onSubtitleChange,
  onCityChange,
  onActiveChange,
  isEditMode,
  errors = {},
}: BasicInfoSectionProps) {
  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4">
      <Text className="text-lg font-bold text-gray-900 mb-4">Basic Information</Text>
      <View className="gap-4">
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-1">
            Title <Text className="text-red-500">*</Text>
          </Text>
          <TextInput
            className={`bg-gray-50 border rounded-lg px-3 py-2 text-gray-900 ${errors.title ? 'border-red-500' : 'border-gray-200'}`}
            placeholder="e.g., Riyadh Travel Guide"
            value={title}
            onChangeText={onTitleChange}
          />
          {errors.title && <Text className="text-sm text-red-600 mt-1">{errors.title}</Text>}
        </View>

        <View>
          <Text className="text-sm font-medium text-gray-700 mb-1">
            Slug <Text className="text-red-500">*</Text>
          </Text>
          <TextInput
            className={`bg-gray-50 border rounded-lg px-3 py-2 text-gray-900 ${errors.slug ? 'border-red-500' : 'border-gray-200'}`}
            placeholder="e.g., riyadh-travel-guide"
            value={slug}
            onChangeText={onSlugChange}
            editable={!isEditMode}
          />
          {errors.slug && <Text className="text-sm text-red-600 mt-1">{errors.slug}</Text>}
          {!isEditMode && (
            <Text className="text-xs text-gray-500 mt-1">
              URL-friendly version (lowercase, hyphens only)
            </Text>
          )}
        </View>

        <View>
          <Text className="text-sm font-medium text-gray-700 mb-1">Subtitle</Text>
          <TextInput
            className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
            placeholder="Optional subtitle"
            value={subtitle}
            onChangeText={onSubtitleChange}
          />
        </View>

        <View>
          <Text className="text-sm font-medium text-gray-700 mb-1">
            City <Text className="text-red-500">*</Text>
          </Text>
          <CustomPicker
            value={cityId || 'all'}
            onValueChange={onCityChange}
            placeholder="Select City"
            items={[
              { label: 'Select City', value: 'all' },
              ...cities.map((c) => ({ label: c.name, value: c.id })),
            ]}
          />
          {errors.cityId && <Text className="text-sm text-red-600 mt-1">{errors.cityId}</Text>}
        </View>

        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-sm font-medium text-gray-700">Active Status</Text>
            <Text className="text-xs text-gray-500 mt-1">
              {isActive ? 'Tourist place is visible to users' : 'Tourist place is hidden'}
            </Text>
          </View>
          <Switch
            value={isActive}
            onValueChange={onActiveChange}
            trackColor={{ false: '#d1d5db', true: '#1c4233' }}
            thumbColor={isActive ? '#ffffff' : '#f3f4f6'}
          />
        </View>
      </View>
    </View>
  );
}


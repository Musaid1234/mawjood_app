import React from 'react';
import { View, TextInput } from 'react-native';
import { Text } from '../../../common/Text';

interface SEOSectionProps {
  metaTitle: string;
  metaDescription: string;
  onMetaTitleChange: (value: string) => void;
  onMetaDescriptionChange: (value: string) => void;
  errors?: Record<string, string>;
}

export default function SEOSection({
  metaTitle,
  metaDescription,
  onMetaTitleChange,
  onMetaDescriptionChange,
  errors = {},
}: SEOSectionProps) {
  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4">
      <Text className="text-lg font-bold text-gray-900 mb-4">SEO Settings</Text>
      <View className="gap-4">
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-1">Meta Title</Text>
          <TextInput
            className={`bg-gray-50 border rounded-lg px-3 py-2 text-gray-900 ${errors.metaTitle ? 'border-red-500' : 'border-gray-200'}`}
            placeholder="SEO title (max 60 characters)"
            maxLength={60}
            value={metaTitle}
            onChangeText={onMetaTitleChange}
          />
          {errors.metaTitle && <Text className="text-sm text-red-600 mt-1">{errors.metaTitle}</Text>}
          <Text className="text-xs text-gray-500 mt-1">{metaTitle.length}/60 characters</Text>
        </View>
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-1">Meta Description</Text>
          <TextInput
            className={`bg-gray-50 border rounded-lg px-3 py-2 text-gray-900 min-h-[80px] ${errors.metaDescription ? 'border-red-500' : 'border-gray-200'}`}
            placeholder="SEO description (max 160 characters)"
            multiline
            textAlignVertical="top"
            maxLength={160}
            value={metaDescription}
            onChangeText={onMetaDescriptionChange}
          />
          {errors.metaDescription && <Text className="text-sm text-red-600 mt-1">{errors.metaDescription}</Text>}
          <Text className="text-xs text-gray-500 mt-1">{metaDescription.length}/160 characters</Text>
        </View>
      </View>
    </View>
  );
}


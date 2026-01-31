import React, { useState, useEffect } from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import CategoryDropdown from './CategoryDropdown';
import { BusinessFormData, BusinessFormErrors } from '../BusinessForm';

interface BasicInfoSectionProps {
  values: BusinessFormData;
  errors: BusinessFormErrors;
  touched: { [key: string]: boolean };
  setFieldValue: (field: string, value: any) => void;
  handleBlur: (field: string) => void;
  categories: any[];
}

const BasicInfoSection: React.FC<BasicInfoSectionProps> = ({
  values,
  errors,
  touched,
  setFieldValue,
  handleBlur,
  categories,
}) => {
  const [autoSlug, setAutoSlug] = useState(true);

  useEffect(() => {
    if (autoSlug && values.name) {
      const slug = values.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      if (slug !== values.slug) {
        setFieldValue('slug', slug);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.name, autoSlug]);

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      <View className="flex-row items-center gap-3 mb-4">
        <View className="p-2 bg-red-50 rounded-lg">
          <Icon name="information-outline" size={20} color="#dc2626" />
        </View>
        <Text className="text-xl font-bold text-gray-900">Basic Information</Text>
      </View>

      <View className="space-y-4">
        {/* Listing Title */}
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Listing Title <Text className="text-red-500">*</Text>
          </Text>
          <TextInput
            value={values.name}
            onChangeText={(text) => setFieldValue('name', text)}
            onBlur={() => handleBlur('name')}
            placeholder="e.g. Elite Men's Salon"
            placeholderTextColor="#9ca3af"
            className={`w-full px-4 py-3 border rounded-lg ${
              touched.name && errors.name
                ? 'border-red-500'
                : 'border-gray-300'
            }`}
            style={{
              borderColor: touched.name && errors.name ? '#ef4444' : '#d1d5db',
              backgroundColor: '#fff',
            }}
          />
          {touched.name && errors.name && (
            <Text className="mt-1 text-sm text-red-600">{errors.name}</Text>
          )}
        </View>

        {/* Slug */}
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">
            URL Slug <Text className="text-red-500">*</Text>
          </Text>
          <View className="flex-row items-center gap-2">
            <TextInput
              value={values.slug}
              onChangeText={(text) => {
                setAutoSlug(false);
                setFieldValue('slug', text);
              }}
              onBlur={() => handleBlur('slug')}
              placeholder="elite-mens-salon"
              placeholderTextColor="#9ca3af"
              className="flex-1 px-4 py-3 border rounded-lg"
              style={{
                borderColor: touched.slug && errors.slug ? '#ef4444' : '#d1d5db',
                backgroundColor: '#fff',
              }}
            />
            <TouchableOpacity
              onPress={() => setAutoSlug(!autoSlug)}
              className={`px-4 py-3 rounded-lg ${autoSlug ? 'bg-[#1c4233]' : 'bg-gray-100'}`}
              style={{
                backgroundColor: autoSlug ? '#1c4233' : '#f3f4f6',
              }}
            >
              <Text className={`font-medium ${autoSlug ? 'text-white' : 'text-gray-700'}`}>
                Auto
              </Text>
            </TouchableOpacity>
          </View>
          {touched.slug && errors.slug && (
            <Text className="mt-1 text-sm text-red-600">{errors.slug}</Text>
          )}
          <Text className="mt-1 text-xs text-gray-500">
            URL: /businesses/{values.slug || 'your-business-slug'}
          </Text>
        </View>

        {/* Category */}
        <View>
          <CategoryDropdown
            value={values.categoryId}
            onChange={(value) => setFieldValue('categoryId', value)}
            onBlur={() => handleBlur('categoryId')}
            error={touched.categoryId && errors.categoryId ? errors.categoryId : undefined}
            categories={categories}
          />
        </View>

        {/* Description */}
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">About Listing</Text>
          <TextInput
            value={values.description}
            onChangeText={(text) => setFieldValue('description', text)}
            onBlur={() => handleBlur('description')}
            placeholder="Describe your business..."
            placeholderTextColor="#9ca3af"
            multiline
            numberOfLines={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg"
            style={{
              borderColor: touched.description && errors.description ? '#ef4444' : '#d1d5db',
              backgroundColor: '#fff',
              textAlignVertical: 'top',
              minHeight: 100,
            }}
          />
          {touched.description && errors.description && (
            <Text className="mt-1 text-sm text-red-600">{errors.description}</Text>
          )}
        </View>
      </View>
    </View>
  );
};

export default BasicInfoSection;


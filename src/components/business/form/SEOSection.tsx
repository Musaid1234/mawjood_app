import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { BusinessFormData, BusinessFormErrors } from '../BusinessForm';

interface SEOSectionProps {
  values: BusinessFormData;
  errors: BusinessFormErrors;
  touched: { [key: string]: boolean };
  setFieldValue: (field: string, value: any) => void;
  handleBlur: (field: string) => void;
}

const SEOSection: React.FC<SEOSectionProps> = ({
  values,
  errors,
  touched,
  setFieldValue,
  handleBlur,
}) => {
  const [showSEO, setShowSEO] = useState(false);

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center gap-3">
          <View className="p-2 bg-indigo-50 rounded-lg">
            <Icon name="magnify" size={20} color="#6366f1" />
          </View>
          <Text className="text-xl font-bold text-gray-900">SEO Settings</Text>
        </View>
        <TouchableOpacity onPress={() => setShowSEO(!showSEO)}>
          <Icon
            name={showSEO ? 'chevron-up' : 'chevron-down'}
            size={24}
            color="#1c4233"
          />
        </TouchableOpacity>
      </View>

      {showSEO && (
        <View className="pt-4 border-t border-gray-200 space-y-4">
          {/* Meta Title */}
          <View>
            <Text className="text-sm font-medium text-gray-700 mb-2">Meta Title</Text>
            <TextInput
              value={values.metaTitle}
              onChangeText={(text) => setFieldValue('metaTitle', text)}
              onBlur={() => handleBlur('metaTitle')}
              placeholder="Elite Men's Salon - Best Barber Shop in Riyadh"
              placeholderTextColor="#9ca3af"
              maxLength={60}
              className={`w-full px-4 py-3 border rounded-lg ${
                touched.metaTitle && errors.metaTitle ? 'border-red-500' : 'border-gray-300'
              }`}
              style={{
                borderColor: touched.metaTitle && errors.metaTitle ? '#ef4444' : '#d1d5db',
                backgroundColor: '#fff',
              }}
            />
            <View className="flex-row justify-between mt-1">
              <Text className="text-sm text-gray-500">Recommended: 50-60 characters</Text>
              <Text className="text-sm text-gray-500">{values.metaTitle?.length || 0}/60</Text>
            </View>
          </View>

          {/* Meta Description */}
          <View>
            <Text className="text-sm font-medium text-gray-700 mb-2">Meta Description</Text>
            <TextInput
              value={values.metaDescription}
              onChangeText={(text) => setFieldValue('metaDescription', text)}
              onBlur={() => handleBlur('metaDescription')}
              placeholder="Professional men's grooming services in Riyadh..."
              placeholderTextColor="#9ca3af"
              multiline
              numberOfLines={3}
              maxLength={160}
              className={`w-full px-4 py-3 border rounded-lg ${
                touched.metaDescription && errors.metaDescription ? 'border-red-500' : 'border-gray-300'
              }`}
              style={{
                borderColor: touched.metaDescription && errors.metaDescription ? '#ef4444' : '#d1d5db',
                backgroundColor: '#fff',
                textAlignVertical: 'top',
                minHeight: 80,
              }}
            />
            <View className="flex-row justify-between mt-1">
              <Text className="text-sm text-gray-500">Recommended: 120-160 characters</Text>
              <Text className="text-sm text-gray-500">{values.metaDescription?.length || 0}/160</Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default SEOSection;


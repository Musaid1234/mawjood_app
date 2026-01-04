import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Text } from '../../common/Text';

export type AdType = 'CATEGORY' | 'TOP' | 'FOOTER' | 'BUSINESS_LISTING' | 'BLOG_LISTING' | 'HOMEPAGE' | 'HERO_STRIP';

interface AdTypeSelectorProps {
  adType: AdType;
  onAdTypeChange: (adType: AdType) => void;
}

const adTypes: { value: AdType; label: string }[] = [
  { value: 'CATEGORY', label: 'Category Sidebar' },
  { value: 'BUSINESS_LISTING', label: 'Business Listing' },
  { value: 'BLOG_LISTING', label: 'Blog Listing' },
  { value: 'HOMEPAGE', label: 'Homepage' },
  { value: 'HERO_STRIP', label: 'Hero Strip' },
  { value: 'TOP', label: 'Top Banner' },
  { value: 'FOOTER', label: 'Footer Banner' },
];

const getAdTypeDescription = (type: AdType) => {
  switch (type) {
    case 'CATEGORY':
      return {
        title: '📍 Category Sidebar (Right Sidebar on Category Pages)',
        description: 'Displays in the right sidebar on category listing pages. Vertical/square format recommended (300×350px).',
      };
    case 'BUSINESS_LISTING':
      return {
        title: '📍 Business Listing Sidebar (Right Sidebar on /businesses)',
        description: 'Displays in the right sidebar on the businesses listing page (/businesses). Vertical format recommended (300×350px). No category/location targeting needed.',
      };
    case 'BLOG_LISTING':
      return {
        title: '📍 Blog Listing Sidebar (Right Sidebar on Blog Listing)',
        description: 'Displays in the right sidebar on blog listing pages. Vertical format recommended (300×350px). No category/location targeting needed.',
      };
    case 'HOMEPAGE':
      return {
        title: '📍 Homepage Banner (Top of Homepage)',
        description: 'Displays as a prominent banner on the homepage. Horizontal format recommended (1278×184px). No category/location targeting needed.',
      };
    case 'HERO_STRIP':
      return {
        title: '📍 Hero Strip (Small Strip Above Hero Section)',
        description: 'Displays as a small horizontal strip above the hero section on the homepage. Full width, small height format recommended (1920×48px for desktop, 1920×64px for mobile). No category/location targeting needed.',
      };
    case 'TOP':
      return {
        title: '📍 Top Banner (Top of Pages)',
        description: 'Displays at the top of pages as a horizontal banner. Supports multiple ads with auto-rotation (1278×184px).',
      };
    case 'FOOTER':
      return {
        title: '📍 Footer Banner (Bottom of Pages)',
        description: 'Displays at the bottom of pages as a horizontal banner (1278×184px).',
      };
    default:
      return { title: '', description: '' };
  }
};

export default function AdTypeSelector({ adType, onAdTypeChange }: AdTypeSelectorProps) {
  const description = getAdTypeDescription(adType);

  return (
    <View className="mb-4">
      <Text className="text-lg font-semibold text-gray-900 mb-4">Advertisement Location</Text>
      <View className="flex-row flex-wrap gap-2 mb-4">
        {adTypes.map((type) => (
          <TouchableOpacity
            key={type.value}
            onPress={() => onAdTypeChange(type.value)}
            className={`px-4 py-3 rounded-lg ${
              adType === type.value
                ? 'bg-[#1c4233]'
                : 'bg-gray-100'
            }`}
          >
            <Text className={`text-sm font-semibold ${
              adType === type.value ? 'text-white' : 'text-gray-800'
            }`}>
              {type.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <View className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <Text className="text-sm font-medium text-blue-900 mb-2">
          {description.title}
        </Text>
        <Text className="text-xs text-blue-700">
          {description.description}
        </Text>
      </View>
    </View>
  );
}


import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { businessService, Business } from '../../services/business.service';
import { useCityStore } from '../../store/cityStore';

interface Props {
  categoryId: string;
  categorySlug: string;
  locationId?: string;
  locationType?: 'city' | 'region' | 'country';
  currentBusinessId: string;
}

type SimilarBusinessesNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const SimilarBusinesses: React.FC<Props> = ({
  categoryId,
  categorySlug,
  locationId,
  locationType = 'city',
  currentBusinessId,
}) => {
  const navigation = useNavigation<SimilarBusinessesNavigationProp>();
  const { selectedCity, selectedLocation } = useCityStore();

  const { data, isLoading } = useQuery({
    queryKey: ['similarBusinesses', categoryId, locationId, locationType, currentBusinessId],
    queryFn: async () => {
      const result = await businessService.searchBusinesses({
        categoryIds: [categoryId],
        locationId,
        locationType,
        limit: 6,
      });
      // Filter out current business
      const filtered = result.businesses.filter((b: Business) => b.id !== currentBusinessId);
      return filtered.slice(0, 4);
    },
    enabled: !!categoryId && !!locationId,
  });

  const businesses = data || [];

  const handleBusinessPress = (business: Business) => {
    navigation.navigate('BusinessDetails', {
      businessId: '',
      businessSlug: business.slug,
    });
  };

  const handleViewAll = () => {
    const locationSlug = selectedLocation?.slug || selectedCity?.slug || 'riyadh';
    navigation.navigate('CategoryDetails', {
      categoryId: '',
      categorySlug,
    });
  };

  if (isLoading) {
    return (
      <View className="bg-white rounded-2xl p-6 shadow-sm mb-4">
        <View className="animate-pulse">
          <View className="h-8 bg-gray-200 rounded w-1/3 mb-6" />
          <View className="flex-row flex-wrap gap-4">
            {[1, 2, 3, 4].map((i) => (
              <View key={i} className="w-[48%] h-48 bg-gray-200 rounded-lg" />
            ))}
          </View>
        </View>
      </View>
    );
  }

  if (businesses.length === 0) {
    return null;
  }

  return (
    <View className="bg-white rounded-2xl p-6 shadow-sm mb-4">
      <View className="flex-row items-center justify-between mb-6">
        <Text className="text-2xl font-bold text-gray-900">Similar Businesses</Text>
        <TouchableOpacity onPress={handleViewAll} className="flex-row items-center gap-1">
          <Text className="text-primary font-semibold text-sm">View All</Text>
          <Icon name="chevron-right" size={20} color="#1c4233" />
        </TouchableOpacity>
      </View>

      <View className="flex-row flex-wrap gap-4">
        {businesses.map((business) => (
          <TouchableOpacity
            key={business.id}
            onPress={() => handleBusinessPress(business)}
            className="w-full border border-gray-200 rounded-lg overflow-hidden"
            activeOpacity={0.8}
          >
            {/* Image */}
            <View className="relative h-40 bg-gray-200">
              {business.coverImage || business.logo ? (
                <Image
                  source={{
                    uri: business.coverImage || business.logo || undefined,
                  }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <View className="w-full h-full items-center justify-center">
                  <Icon name="store" size={48} color="#d1d5db" />
                </View>
              )}

              {/* Rating Badge */}
              {business.averageRating > 0 && (
                <View className="absolute top-3 right-3 flex-row items-center gap-1 bg-white px-2 py-1 rounded shadow-md">
                  <Text className="text-sm font-bold text-gray-900">
                    {business.averageRating.toFixed(1)}
                  </Text>
                  <Icon name="star" size={14} color="#FFD700" />
                </View>
              )}
            </View>

            {/* Content */}
            <View className="p-4">
              <Text className="font-bold text-gray-900 mb-2" numberOfLines={1}>
                {business.name}
              </Text>

              <View className="flex-row items-center gap-2 mb-2">
                <Icon name="map-marker" size={14} color="#6b7280" />
                <Text className="text-sm text-gray-600 flex-1" numberOfLines={1}>
                  {business.address}
                </Text>
              </View>

              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-gray-600">{business.category.name}</Text>
                {business.totalReviews > 0 && (
                  <Text className="text-sm text-gray-500">
                    {business.totalReviews} {business.totalReviews === 1 ? 'review' : 'reviews'}
                  </Text>
                )}
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default SimilarBusinesses;


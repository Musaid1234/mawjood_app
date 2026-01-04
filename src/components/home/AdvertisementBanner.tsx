import React, { use } from 'react';
import { View, TouchableOpacity, Image, ActivityIndicator, Linking, Alert } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { advertisementService, Advertisement } from '../../services/advertisement.service';
import { useCityStore } from '../../store/cityStore';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface AdvertisementBannerProps {
  adType?: 'HOMEPAGE' | 'HERO_STRIP' | 'BUSINESS_LISTING';
}

export const AdvertisementBanner = ({ adType = 'HOMEPAGE' }: AdvertisementBannerProps) => {
  const { selectedLocation, selectedCity } = useCityStore();
  const navigation = useNavigation<NavigationProp>();

  const { data: ad, isLoading, isError, error } = useQuery<Advertisement | null>({
    queryKey: ['advertisement', adType, selectedLocation?.id, selectedCity?.id],
    queryFn: async () => {
      const locationId = selectedLocation?.id || selectedCity?.id;
      const locationType = selectedLocation?.type || 'city';

      return await advertisementService.getDisplayAdvertisement({
        locationId,
        locationType: locationType as 'city' | 'region' | 'country',
        adType,
      });
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!selectedCity || !!selectedLocation,
    retry: 1, // Retry once on failure
  });

  if (isLoading) {
    return (
      <View className="h-32 mx-4 my-4 bg-gray-200 rounded-xl items-center justify-center">
        <ActivityIndicator size="small" color="#1c4233" />
      </View>
    );
  }

  // Silently fail - ads are optional, don't show error UI
  if (isError || !ad) {
    if (isError) {
      console.error('Failed to load advertisement:', error);
    }
    return null;
  }

  const handlePress = async () => {
    if (ad?.targetUrl) {
      try {
        const canOpen = await Linking.canOpenURL(ad.targetUrl);
        if (canOpen) {
          await Linking.openURL(ad.targetUrl);
        } else {
          Alert.alert('Error', 'Cannot open this link');
        }
      } catch (error) {
        console.error('Error opening URL:', error);
        Alert.alert('Error', 'Failed to open link');
      }
    }
  };

  return (
    <View className="mx-4 my-2">
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.9}
        className="rounded-xl overflow-hidden bg-white"
      >
        <Image
          source={{ uri: ad?.imageUrl || '' }}
          className="w-full h-16"
          resizeMode="contain"
        />
      </TouchableOpacity>
    </View>
  );
};

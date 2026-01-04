import React from 'react';
import { View, FlatList, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Text } from '../common/Text';
import { SectionHeader } from '../common/SectionHeader';
import { useQuery } from '@tanstack/react-query';
import { touristPlaceService, TouristPlace } from '../../services/touristPlace.service';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface TouristPlacesSectionProps {
  onSeeAll?: () => void;
}

export const TouristPlacesSection = ({ onSeeAll }: TouristPlacesSectionProps) => {
  const navigation = useNavigation<NavigationProp>();

  const { data: touristPlaces, isLoading, isError, error } = useQuery<TouristPlace[]>({
    queryKey: ['tourist-places', 'home'],
    queryFn: async () => {
      try {
        // Backend already filters by isActive: true, so we just take first 6
        const places = await touristPlaceService.getAll({
          limit: 6,
          page: 1,
        });
        console.log('Tourist places fetched:', places?.length || 0, places);
        
        return places || [];
      } catch (err) {
        console.error('Error in TouristPlacesSection queryFn:', err);
        throw err;
      }
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1, // Retry once on failure
  });

  const handlePlacePress = (place: TouristPlace) => {
    // Navigate to tourist place details
    // You might need to add this route to your navigation
    console.log('Tourist place pressed:', place.slug);
    // navigation.navigate('TouristPlaceDetails', { slug: place.slug });
  };

  if (isLoading) {
    return (
      <View className="h-32 mx-4 my-4 bg-gray-200 rounded-xl items-center justify-center">
        <ActivityIndicator size="small" color="#1c4233" />
      </View>
    );
  }

  // Silently fail - don't show error UI, just don't render the section
  if (isError || !touristPlaces || (Array.isArray(touristPlaces) && touristPlaces.length === 0)) {
    if (isError) {
      console.error('Failed to load tourist places:', error);
    }
    return null;
  }

  // Ensure touristPlaces is an array
  const placesArray = Array.isArray(touristPlaces) ? touristPlaces : [];
  
  if (placesArray.length === 0) {
    return null;
  }

  const renderPlaceCard = ({ item }: { item: TouristPlace }) => {
    // Get first gallery image or use placeholder
    const galleryImages = Array.isArray(item.galleryImages) 
      ? item.galleryImages 
      : item.galleryImages 
        ? JSON.parse(item.galleryImages as any) 
        : [];
    const mainImage = galleryImages[0] || 'https://via.placeholder.com/110x100';

    return (
      <TouchableOpacity
        onPress={() => handlePlacePress(item)}
        className="bg-white rounded-lg border border-gray-200 overflow-hidden mr-3"
        style={{ width: 280 }}
      >
        <View className="flex-row h-24">
          {/* Image Side (Left) */}
          <View className="w-[110px] h-full bg-gray-100">
            <Image
              source={{ uri: mainImage }}
              className="w-full h-full"
              resizeMode="cover"
            />
          </View>

          {/* Content Side (Right) */}
          <View className="flex-1 p-3 justify-center">
            <Text className="font-bold text-gray-900 text-[15px]" numberOfLines={1}>
              {item.city.name}
            </Text>
            <Text className="text-[#0076D7] text-[14px] font-medium mt-1">
              Explore →
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View className="my-2">
      <SectionHeader
        title="Explore Top Tourist Places"
        subtitle="Check out the top tourist places in your area."
        onSeeAll={onSeeAll}
      />

      <FlatList
        data={placesArray}
        renderItem={renderPlaceCard}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 4 }}
        snapToAlignment="start"
        decelerationRate="fast"
        snapToInterval={296}
      />
    </View>
  );
};


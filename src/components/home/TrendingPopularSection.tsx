import React from 'react';
import { View, FlatList } from 'react-native';
import { SectionHeader } from '../common/SectionHeader';
import { BusinessCard } from '../common/BusinessCard';
import { BusinessListSkeleton } from '../skeletons/CategorySkeleton';
import { useQuery } from '@tanstack/react-query';
import { businessService, Business } from '../../services/business.service';
import { useCityStore } from '../../store/cityStore';

interface TrendingPopularSectionProps {
  onBusinessPress: (business: Business) => void;
  onSeeAll: () => void;
}

export const TrendingPopularSection = ({ onBusinessPress, onSeeAll }: TrendingPopularSectionProps) => {
  const { selectedCity, selectedLocation } = useCityStore();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['featured-businesses', selectedLocation?.id, selectedLocation?.type, selectedCity?.id],
    queryFn: () => {
      // Use the new API structure with locationId and locationType
      const locationId = selectedLocation?.id ?? selectedCity?.id;
      const locationType = selectedLocation?.type ?? 'city';
      
      return businessService.getFeaturedBusinesses({
        limit: 8,
        locationId,
        locationType,
      });
    },
    enabled: !!selectedCity || !!selectedLocation,
    retry: 1, // Retry once on failure
  });

  if (isLoading) {
    return <BusinessListSkeleton horizontal count={8} />;
  }

  // Silently fail - don't show error UI, just don't render the section
  if (isError || !data) {
    if (isError) {
      console.error('Failed to load trending businesses:', error);
    }
    return null;
  }

  // Extract businesses from response (always returns object with businesses array now)
  const businesses = (data as any)?.businesses || [];

  return (
    <View className="my-4">
      <SectionHeader 
        title="Trending & Popular" 
        subtitle="Hot & Popular Business Listings"
        onSeeAll={onSeeAll} 
      />
      <FlatList
        data={businesses}
        renderItem={({ item }) => (
          <BusinessCard business={item} onPress={onBusinessPress} />
        )}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 4 }}
        snapToAlignment="start"
        decelerationRate="fast"
        snapToInterval={210}
      />
    </View>
  );
};


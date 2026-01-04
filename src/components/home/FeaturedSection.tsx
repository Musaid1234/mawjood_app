import React from 'react';
import { View, FlatList } from 'react-native';
import { SectionHeader } from '../common/SectionHeader';
import { BusinessCard } from '../common/BusinessCard';
import { BusinessListSkeleton } from '../skeletons/CategorySkeleton';
import { useQuery } from '@tanstack/react-query';
import { businessService, Business } from '../../services/business.service';
import { useCityStore } from '../../store/cityStore';

interface FeaturedSectionProps {
  onBusinessPress: (business: Business) => void;
  onSeeAll: () => void;
}

export const FeaturedSection = ({ onBusinessPress, onSeeAll }: FeaturedSectionProps) => {
  const { selectedCity } = useCityStore();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['featuredBusinesses', selectedCity?.id],
    queryFn: () =>
      businessService.getFeaturedBusinesses({
        limit: 6,
        cityId: selectedCity?.id,
      }),
    enabled: !!selectedCity,
  });

  if (isLoading) {
    return <BusinessListSkeleton horizontal count={6} />;
  }

  if (isError || !data || !Array.isArray(data) || data.length === 0) {
    return null;
  }

  const businesses = data as Business[];

  return (
    <View className="mb-6">
      <SectionHeader 
        title="Trending Now" 
        subtitle="Most popular this week"
        onSeeAll={onSeeAll} 
      />
      <FlatList
        data={businesses}
        renderItem={({ item }) => (
          <BusinessCard business={item} onPress={onBusinessPress}  />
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
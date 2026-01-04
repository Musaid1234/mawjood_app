import React from 'react';
import { View, FlatList } from 'react-native';
import { SectionHeader } from '../common/SectionHeader';
import { BusinessCard } from '../common/BusinessCard';
import { BusinessListSkeleton } from '../skeletons/CategorySkeleton';
import { useQuery } from '@tanstack/react-query';
import { businessService, Business } from '../../services/business.service';
import { useCityStore } from '../../store/cityStore';

interface RecentSectionProps {
  onBusinessPress: (business: Business) => void;
  onSeeAll: () => void;
}

export const RecentSection = ({ onBusinessPress, onSeeAll }: RecentSectionProps) => {
  const { selectedCity } = useCityStore();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['recentBusinesses', selectedCity?.id],
    queryFn: () => businessService.getRecentBusinesses({ 
      limit: 5,
      cityId: selectedCity?.id 
    }),
    enabled: !!selectedCity,
  });

  if (isLoading) {
    return <BusinessListSkeleton horizontal count={3} />;
  }

  if (isError || !data || data.length === 0) {
    return null;
  }

  const businesses = data;

  return (
    <View className="mb-6">
      <SectionHeader 
        title="Popular Businesses" 
        subtitle="Highly rated in your area"
        onSeeAll={onSeeAll} 
      />
      <FlatList
        data={businesses}
        renderItem={({ item }) => <BusinessCard business={item} onPress={onBusinessPress} />}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16 }}
      />
    </View>
  );
};
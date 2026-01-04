import React from 'react';
import { View } from 'react-native';
import { Text } from '../../common/Text';

interface TouristPlaceStatsCardsProps {
  totalPlaces: number;
  activePlaces: number;
  inactivePlaces: number;
}

export default function TouristPlaceStatsCards({ totalPlaces, activePlaces, inactivePlaces }: TouristPlaceStatsCardsProps) {
  return (
    <View className="flex-row gap-3 mb-4">
      <View className="flex-1 bg-[#1c4233] rounded-lg p-4">
        <Text className="text-sm text-white opacity-90">Total Places</Text>
        <Text className="text-3xl font-bold text-white mt-1">{totalPlaces}</Text>
      </View>
      <View className="flex-1 bg-[#245240] rounded-lg p-4">
        <Text className="text-sm text-white opacity-90">Active</Text>
        <Text className="text-3xl font-bold text-white mt-1">{activePlaces}</Text>
      </View>
      <View className="flex-1 bg-[#2d624d] rounded-lg p-4">
        <Text className="text-sm text-white opacity-90">Inactive</Text>
        <Text className="text-3xl font-bold text-white mt-1">{inactivePlaces}</Text>
      </View>
    </View>
  );
}


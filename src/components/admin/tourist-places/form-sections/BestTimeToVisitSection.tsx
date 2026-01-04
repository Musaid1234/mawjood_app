import React from 'react';
import { View, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../../common/Text';

interface SeasonData {
  label: string;
  months: string;
  season: string;
  points: string[];
}

interface BestTimeToVisitSectionProps {
  bestTimeToVisit: {
    winter: SeasonData;
    summer: SeasonData;
    monsoon: SeasonData;
  };
  onBestTimeToVisitChange: (data: {
    winter: SeasonData;
    summer: SeasonData;
    monsoon: SeasonData;
  }) => void;
}

export default function BestTimeToVisitSection({
  bestTimeToVisit,
  onBestTimeToVisitChange,
}: BestTimeToVisitSectionProps) {
  const updateSeason = (season: 'winter' | 'summer' | 'monsoon', field: keyof SeasonData, value: any) => {
    onBestTimeToVisitChange({
      ...bestTimeToVisit,
      [season]: {
        ...bestTimeToVisit[season],
        [field]: value,
      },
    });
  };

  const addPoint = (season: 'winter' | 'summer' | 'monsoon') => {
    const newPoints = [...bestTimeToVisit[season].points, ''];
    updateSeason(season, 'points', newPoints);
  };

  const removePoint = (season: 'winter' | 'summer' | 'monsoon', index: number) => {
    const newPoints = bestTimeToVisit[season].points.filter((_, i) => i !== index);
    updateSeason(season, 'points', newPoints);
  };

  const updatePoint = (season: 'winter' | 'summer' | 'monsoon', index: number, value: string) => {
    const newPoints = [...bestTimeToVisit[season].points];
    newPoints[index] = value;
    updateSeason(season, 'points', newPoints);
  };

  const renderSeason = (season: 'winter' | 'summer' | 'monsoon', seasonData: SeasonData) => {
    return (
      <View key={season} className="mb-4 p-3 bg-gray-50 rounded-lg">
        <Text className="font-semibold text-gray-900 mb-3">{seasonData.label}</Text>
        
        <View className="mb-3">
          <Text className="text-sm font-medium text-gray-700 mb-1">Months</Text>
          <TextInput
            className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
            placeholder="e.g., Oct to Mar"
            value={seasonData.months}
            onChangeText={(value) => updateSeason(season, 'months', value)}
          />
        </View>

        <View className="mb-3">
          <Text className="text-sm font-medium text-gray-700 mb-1">Season Type</Text>
          <TextInput
            className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
            placeholder="e.g., Peak Season"
            value={seasonData.season}
            onChangeText={(value) => updateSeason(season, 'season', value)}
          />
        </View>

        <View className="mb-2">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-sm font-medium text-gray-700">Key Points</Text>
            <TouchableOpacity
              onPress={() => addPoint(season)}
              className="bg-[#1c4233] rounded-lg px-3 py-1"
            >
              <Icon name="plus" size={16} color="white" />
            </TouchableOpacity>
          </View>
          {seasonData.points.map((point, index) => (
            <View key={index} className="flex-row items-center gap-2 mb-2">
              <TextInput
                className="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                placeholder={`Point ${index + 1}`}
                value={point}
                onChangeText={(value) => updatePoint(season, index, value)}
              />
              <TouchableOpacity
                onPress={() => removePoint(season, index)}
                className="bg-red-500 rounded-lg p-2"
              >
                <Icon name="close" size={16} color="white" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4">
      <Text className="text-lg font-bold text-gray-900 mb-4">Best Time to Visit</Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        {renderSeason('winter', bestTimeToVisit.winter)}
        {renderSeason('summer', bestTimeToVisit.summer)}
        {renderSeason('monsoon', bestTimeToVisit.monsoon)}
      </ScrollView>
    </View>
  );
}


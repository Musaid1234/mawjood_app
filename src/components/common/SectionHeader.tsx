import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  onSeeAll?: () => void;
  showSeeAll?: boolean;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  onSeeAll,
  showSeeAll = true,
}) => {
  return (
    <View className="flex-row justify-between items-center px-4 mb-3">
      <View className="flex-1">
        <Text className="text-lg font-bold text-gray-800">
          {title}
        </Text>
        {subtitle && (
          <Text className="text-sm text-gray-500 mt-0.5">
            {subtitle}
          </Text>
        )}
      </View>
      
      {showSeeAll && onSeeAll && (
        <TouchableOpacity
          onPress={onSeeAll}
          className="flex-row items-center"
        >
          <Text className="text-primary font-semibold mr-1">
            See All
          </Text>
          <Icon name="chevron-right" size={18} color="#1c4233" />
        </TouchableOpacity>
      )}
    </View>
  );
};
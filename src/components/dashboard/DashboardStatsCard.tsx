import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface DashboardStatsCardProps {
  title: string;
  value: string | number;
  icon: string;
  color: string;
  subtitle?: string;
  subtitleAsBadge?: boolean; // For "X today" style badges
  onPress?: () => void;
}

export const DashboardStatsCard: React.FC<DashboardStatsCardProps> = ({
  title,
  value,
  icon,
  color,
  subtitle,
  subtitleAsBadge = false,
  onPress,
}) => {
  const CardComponent = onPress ? TouchableOpacity : View;

  return (
    <CardComponent
      onPress={onPress}
      className="rounded-xl p-4 shadow-md"
      style={{ backgroundColor: color }}
    >
      <View className="flex-row items-start justify-between mb-2">
        <Text className="text-xs font-medium" style={{ color: 'rgba(255, 255, 255, 0.8)' }}>
          {title}
        </Text>
        <View className="bg-white/10 p-1.5 rounded-lg">
          <Icon name={icon} size={16} color="#ffffff" />
        </View>
      </View>
      {subtitle && subtitleAsBadge ? (
        <View className="flex-row items-end gap-2">
          <Text className="text-2xl font-bold text-white">
            {value}
          </Text>
          <View className="bg-white/10 px-1.5 py-0.5 rounded mb-1">
            <Text className="text-[10px]" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>
              {subtitle}
            </Text>
          </View>
        </View>
      ) : (
        <View>
          <Text className="text-2xl font-bold text-white">
            {value}
          </Text>
          {subtitle && (
            <Text className="text-[10px] mt-1" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>
              {subtitle}
            </Text>
          )}
        </View>
      )}
    </CardComponent>
  );
};


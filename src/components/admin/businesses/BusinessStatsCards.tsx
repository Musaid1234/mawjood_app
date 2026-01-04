import React from 'react';
import { View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';

interface BusinessStatsCardsProps {
  total: number;
  pending: number;
  approved: number;
  suspended: number;
  rejected: number;
}

export default function BusinessStatsCards({
  total,
  pending,
  approved,
  suspended,
  rejected,
}: BusinessStatsCardsProps) {
  const stats = [
    {
      title: 'Total Businesses',
      value: total,
      icon: 'store',
      bgColor: 'bg-[#1c4233]',
    },
    {
      title: 'Pending Approvals',
      value: pending,
      icon: 'clock-outline',
      bgColor: 'bg-[#245240]',
    },
    {
      title: 'Approved',
      value: approved,
      icon: 'check-circle',
      bgColor: 'bg-[#2d624d]',
    },
    {
      title: 'Suspended',
      value: suspended,
      icon: 'pause-circle',
      bgColor: 'bg-[#36725a]',
    },
    {
      title: 'Rejected',
      value: rejected,
      icon: 'close-circle',
      bgColor: 'bg-[#3d7e65]',
    },
  ];

  return (
    <View className="flex-row flex-wrap gap-3">
      {stats.map((stat, index) => (
        <View key={index} className={`${stat.bgColor} rounded-lg p-4 flex-1 min-w-[45%]`}>
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-xs opacity-90 mb-2 text-white">{stat.title}</Text>
              <Text className="text-2xl font-bold text-white">
                {stat.value.toLocaleString()}
              </Text>
            </View>
            <Icon name={stat.icon} size={32} color="white" style={{ opacity: 0.8 }} />
          </View>
        </View>
      ))}
    </View>
  );
}


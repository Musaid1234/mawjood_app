import React from 'react';
import { View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';

interface UserStatsCardsProps {
  totalUsers: number;
  activeUsers: number;
  businessOwners: number;
  admins: number;
}

export default function UserStatsCards({
  totalUsers,
  activeUsers,
  businessOwners,
  admins,
}: UserStatsCardsProps) {
  const stats = [
    {
      title: 'Total Users',
      value: totalUsers,
      icon: 'account-group',
      bgColor: 'bg-[#1c4233]',
    },
    {
      title: 'Active Users',
      value: activeUsers,
      icon: 'account-check',
      bgColor: 'bg-[#245240]',
    },
    {
      title: 'Business Owners',
      value: businessOwners,
      icon: 'store',
      bgColor: 'bg-[#2d624d]',
    },
    {
      title: 'Admins',
      value: admins,
      icon: 'shield-account',
      bgColor: 'bg-[#36725a]',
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


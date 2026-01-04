import React from 'react';
import { View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';

interface StatsOverviewProps {
  stats: {
    totalUsers: number;
    totalBusinesses: number;
    totalReviews: number;
    totalPayments: number;
  };
}

export default function StatsOverview({ stats }: StatsOverviewProps) {
  const statCards = [
    {
      title: 'Total Businesses',
      value: stats.totalBusinesses,
      icon: 'office-building',
      bgColor: 'bg-[#1c4233]',
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: 'account-group',
      bgColor: 'bg-[#245240]',
    },
    {
      title: 'Total Reviews',
      value: stats.totalReviews,
      icon: 'star',
      bgColor: 'bg-[#2d624d]',
    },
    {
      title: 'Total Payments',
      value: stats.totalPayments,
      icon: 'credit-card',
      bgColor: 'bg-[#36725a]',
    },
  ];

  return (
    <View className="flex-row flex-wrap gap-3">
      {statCards.map((stat, index) => (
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


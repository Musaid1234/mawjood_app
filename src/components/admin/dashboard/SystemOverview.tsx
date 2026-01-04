import React from 'react';
import { View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';

interface SystemOverviewProps {
  system: {
    totalCategories: number;
    totalCities: number;
    totalRegions: number;
    activeAdmins: number;
  };
}

export default function SystemOverview({ system }: SystemOverviewProps) {
  const stats = [
    {
      label: 'Cities',
      value: system.totalCities,
      icon: 'map-marker',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      label: 'States',
      value: system.totalRegions,
      icon: 'layers',
      color: 'text-[#1c4233]',
      bgColor: 'bg-green-50',
    },
    {
      label: 'Categories',
      value: system.totalCategories,
      icon: 'folder',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      label: 'Active Admins',
      value: system.activeAdmins,
      icon: 'shield-account',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
  ];

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4">
      <Text className="text-lg font-bold text-gray-900 mb-4">System Overview</Text>
      <View className="flex-row flex-wrap gap-3">
        {stats.map((stat, index) => (
          <View
            key={index}
            className="flex-row items-center gap-2 p-3 rounded-lg border border-gray-200 flex-1 min-w-[45%]"
          >
            <View className={`${stat.bgColor} p-2 rounded-lg`}>
              <Icon 
                name={stat.icon} 
                size={16} 
                color={stat.color === 'text-blue-600' ? '#2563eb' : stat.color === 'text-[#1c4233]' ? '#1c4233' : stat.color === 'text-orange-600' ? '#ea580c' : '#9333ea'} 
              />
            </View>
            <View>
              <Text className="text-xs text-gray-600">{stat.label}</Text>
              <Text className="text-lg font-bold text-gray-900">{stat.value}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}


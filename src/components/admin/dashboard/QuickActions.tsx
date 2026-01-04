import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';

export default function QuickActions() {
  const actions = [
    {
      label: 'View Businesses',
      icon: 'office-building',
      color: 'text-[#1c4233]',
      bgColor: 'bg-green-50',
    },
    {
      label: 'Manage Users',
      icon: 'account-group',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      label: 'Add Blog',
      icon: 'plus',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      label: 'View Categories',
      icon: 'folder-open',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
  ];

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4">
      <Text className="text-lg font-bold text-gray-900 mb-4">Quick Actions</Text>
      <View>
        {actions.map((action, index) => (
          <TouchableOpacity
            key={index}
            className={`flex-row items-center gap-3 p-3 rounded-lg border border-gray-200 active:bg-gray-50 ${index < actions.length - 1 ? 'mb-2' : ''}`}
          >
            <View className={`${action.bgColor} p-2 rounded-lg`}>
              <Icon 
                name={action.icon} 
                size={16} 
                color={action.color === 'text-[#1c4233]' ? '#1c4233' : action.color === 'text-blue-600' ? '#2563eb' : action.color === 'text-purple-600' ? '#9333ea' : '#ea580c'} 
              />
            </View>
            <Text className="font-medium text-sm text-gray-700">{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}


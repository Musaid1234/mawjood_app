import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';

interface BusinessStatusBreakdownProps {
  status: {
    pending: number;
    approved: number;
    rejected: number;
    suspended: number;
  };
}

export default function BusinessStatusBreakdown({ status }: BusinessStatusBreakdownProps) {
  const statuses = [
    {
      label: 'Pending',
      value: status.pending,
      icon: 'clock-outline',
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
    },
    {
      label: 'Approved',
      value: status.approved,
      icon: 'check-circle-outline',
      color: 'text-[#1c4233]',
      bgColor: 'bg-green-50',
    },
    {
      label: 'Rejected',
      value: status.rejected,
      icon: 'close-circle-outline',
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      label: 'Suspended',
      value: status.suspended,
      icon: 'cancel',
      color: 'text-gray-600',
      bgColor: 'bg-gray-50',
    },
  ];

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4">
      <Text className="text-lg font-bold text-gray-900 mb-4">Business Status</Text>
      <View>
        {statuses.map((item, index) => (
          <TouchableOpacity
            key={index}
            className={`flex-row items-center justify-between p-3 rounded-lg border border-gray-200 active:bg-gray-50 ${index < statuses.length - 1 ? 'mb-3' : ''}`}
          >
            <View className="flex-row items-center gap-3">
              <View className={`${item.bgColor} p-2.5 rounded-lg`}>
                <Icon 
                  name={item.icon} 
                  size={20} 
                  color={item.color === 'text-amber-600' ? '#f59e0b' : item.color === 'text-[#1c4233]' ? '#1c4233' : item.color === 'text-red-600' ? '#dc2626' : '#4b5563'} 
                />
              </View>
              <Text className="font-medium text-gray-700">{item.label}</Text>
            </View>
            <Text className="text-xl font-bold text-gray-900">{item.value}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}


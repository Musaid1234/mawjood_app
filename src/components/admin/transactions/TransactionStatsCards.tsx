import React from 'react';
import { View } from 'react-native';
import { Text } from '../../common/Text';

interface TransactionStatsCardsProps {
  totalPayments: number;
  totalSubscriptions: number;
}

export default function TransactionStatsCards({ totalPayments, totalSubscriptions }: TransactionStatsCardsProps) {
  return (
    <View className="flex-row gap-3 mb-4">
      <View className="flex-1 bg-[#1c4233] rounded-lg p-4">
        <Text className="text-sm text-white opacity-90">Total Payments</Text>
        <Text className="text-3xl font-bold text-white mt-1">{totalPayments}</Text>
      </View>
      <View className="flex-1 bg-[#245240] rounded-lg p-4">
        <Text className="text-sm text-white opacity-90">Total Subscriptions</Text>
        <Text className="text-3xl font-bold text-white mt-1">{totalSubscriptions}</Text>
      </View>
    </View>
  );
}


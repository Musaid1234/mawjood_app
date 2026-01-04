import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';

type TabType = 'payments' | 'subscriptions';

interface TransactionTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export default function TransactionTabs({ activeTab, onTabChange }: TransactionTabsProps) {
  const tabs: Array<{ id: TabType; label: string; icon: string }> = [
    { id: 'subscriptions', label: 'Subscriptions', icon: 'credit-card' },
    { id: 'payments', label: 'Payments', icon: 'receipt' },
  ];

  return (
    <View className="border-b border-gray-200 mb-4">
      <View className="flex-row">
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            onPress={() => onTabChange(tab.id)}
            className={`flex-1 py-4 px-2 border-b-2 flex-row items-center justify-center gap-2 ${
              activeTab === tab.id
                ? 'border-[#1c4233]'
                : 'border-transparent'
            }`}
          >
            <Icon
              name={tab.icon}
              size={18}
              color={activeTab === tab.id ? '#1c4233' : '#6b7280'}
            />
            <Text
              className={`font-medium ${
                activeTab === tab.id
                  ? 'text-[#1c4233]'
                  : 'text-gray-500'
              }`}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}


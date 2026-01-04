import React from 'react';
import { View, TouchableOpacity, ScrollView } from 'react-native';
import { Text } from '../common/Text';

type TabType = 'overview' | 'services' | 'hours' | 'location' | 'reviews';

interface Props {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

const tabs: { id: TabType; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: 'information' },
  { id: 'services', label: 'Services', icon: 'briefcase' },
  { id: 'hours', label: 'Hours', icon: 'clock-outline' },
  { id: 'location', label: 'Location', icon: 'map-marker' },
  { id: 'reviews', label: 'Reviews', icon: 'star' },
];

const BusinessTabBar: React.FC<Props> = ({ activeTab, onTabChange }) => {
  return (
    <View className="bg-white border-b border-gray-200">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 4 }}
      >
        <View className="flex-row gap-2 py-3">
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              onPress={() => onTabChange(tab.id)}
              className={`px-5 py-2.5 rounded-lg ${
                activeTab === tab.id
                  ? 'bg-primary'
                  : 'bg-gray-100'
              }`}
            >
              <Text
                className={`font-semibold text-sm ${
                  activeTab === tab.id ? 'text-white' : 'text-gray-700'
                }`}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default BusinessTabBar;
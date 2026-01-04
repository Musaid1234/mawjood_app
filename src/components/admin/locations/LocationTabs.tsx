import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';

type TabType = 'cities' | 'regions' | 'countries';

interface LocationTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  citiesCount: number;
  regionsCount: number;
  countriesCount: number;
}

export default function LocationTabs({
  activeTab,
  onTabChange,
  citiesCount,
  regionsCount,
  countriesCount,
}: LocationTabsProps) {
  return (
    <View className="flex-row border-b border-gray-200 mx-4 mb-4">
      <TouchableOpacity
        onPress={() => onTabChange('cities')}
        className={`flex-1 py-3 border-b-2 ${activeTab === 'cities' ? 'border-[#1c4233]' : 'border-transparent'}`}
      >
        <View className="flex-row items-center justify-center gap-2">
          <Icon name="map-marker" size={18} color={activeTab === 'cities' ? '#1c4233' : '#6b7280'} />
          <Text className={`font-medium ${activeTab === 'cities' ? 'text-[#1c4233]' : 'text-gray-500'}`}>
            Cities ({citiesCount})
          </Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => onTabChange('regions')}
        className={`flex-1 py-3 border-b-2 ${activeTab === 'regions' ? 'border-[#1c4233]' : 'border-transparent'}`}
      >
        <View className="flex-row items-center justify-center gap-2">
          <Icon name="map" size={18} color={activeTab === 'regions' ? '#1c4233' : '#6b7280'} />
          <Text className={`font-medium ${activeTab === 'regions' ? 'text-[#1c4233]' : 'text-gray-500'}`}>
            States ({regionsCount})
          </Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => onTabChange('countries')}
        className={`flex-1 py-3 border-b-2 ${activeTab === 'countries' ? 'border-[#1c4233]' : 'border-transparent'}`}
      >
        <View className="flex-row items-center justify-center gap-2">
          <Icon name="earth" size={18} color={activeTab === 'countries' ? '#1c4233' : '#6b7280'} />
          <Text className={`font-medium ${activeTab === 'countries' ? 'text-[#1c4233]' : 'text-gray-500'}`}>
            Countries ({countriesCount})
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}


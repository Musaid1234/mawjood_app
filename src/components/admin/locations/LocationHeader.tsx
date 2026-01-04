import React from 'react';
import { View } from 'react-native';
import { Text } from '../../common/Text';

export default function LocationHeader() {
  return (
    <View className="px-4 pt-6 pb-4">
      <Text className="text-2xl font-bold text-gray-900 mb-1">Locations Management</Text>
      <Text className="text-sm text-gray-600">
        Manage cities, states, and countries across the platform
      </Text>
    </View>
  );
}


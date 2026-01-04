import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface VerificationBadgeProps {
  verified: boolean;
}

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({ verified }) => {
  if (verified) {
    return (
      <View className="bg-green-100 rounded-lg px-2 py-1 flex-row items-center">
        <Icon name="check-circle" size={14} color="#22c55e" />
        <Text className="text-green-700 text-xs font-medium ml-1">
          Verified
        </Text>
      </View>
    );
  }

  return (
    <View className="bg-yellow-100 rounded-lg px-2 py-1 flex-row items-center">
      <Icon name="alert-circle" size={14} color="#eab308" />
      <Text className="text-yellow-700 text-xs font-medium ml-1">
        Unverified
      </Text>
    </View>
  );
};


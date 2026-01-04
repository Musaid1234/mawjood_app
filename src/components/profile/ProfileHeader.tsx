import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';

export const ProfileHeader: React.FC = () => {
  const navigation = useNavigation();

  return (
    <View className="bg-white border-b border-gray-200 px-4 py-3 flex-row items-center justify-between">
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        className="p-2 -ml-2"
      >
        <Icon name="arrow-left" size={24} color="#1a1a1a" />
      </TouchableOpacity>
      <Text className="text-lg font-bold text-gray-900">Profile Settings</Text>
      <View className="w-10" />
    </View>
  );
};


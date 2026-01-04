import React from 'react';
import { View, TextInput } from 'react-native';
import { Text } from '../../../common/Text';

interface AboutSectionProps {
  about: string;
  onAboutChange: (value: string) => void;
}

export default function AboutSection({ about, onAboutChange }: AboutSectionProps) {
  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4">
      <Text className="text-lg font-bold text-gray-900 mb-4">About</Text>
      <TextInput
        className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900 min-h-[150px]"
        placeholder="Write about this tourist place..."
        multiline
        textAlignVertical="top"
        value={about}
        onChangeText={onAboutChange}
      />
    </View>
  );
}


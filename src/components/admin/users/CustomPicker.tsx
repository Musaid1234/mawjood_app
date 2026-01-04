import React, { useState } from 'react';
import { View, TouchableOpacity, Modal, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';

interface PickerItem {
  label: string;
  value: string;
}

interface CustomPickerProps {
  value: string;
  items: PickerItem[];
  onValueChange: (value: string) => void;
  placeholder?: string;
}

export default function CustomPicker({
  value,
  items,
  onValueChange,
  placeholder = 'Select...',
}: CustomPickerProps) {
  const [visible, setVisible] = useState(false);

  const selectedItem = items.find((item) => item.value === value);

  return (
    <>
      <TouchableOpacity
        onPress={() => setVisible(true)}
        className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 flex-row items-center justify-between"
      >
        <Text className="text-gray-900 text-sm">
          {selectedItem ? selectedItem.label : placeholder}
        </Text>
        <Icon name="chevron-down" size={20} color="#6b7280" />
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[50%]">
            <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
              <Text className="text-lg font-bold text-gray-900">{placeholder}</Text>
              <TouchableOpacity onPress={() => setVisible(false)}>
                <Icon name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={items}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    onValueChange(item.value);
                    setVisible(false);
                  }}
                  className={`px-4 py-4 border-b border-gray-100 ${
                    value === item.value ? 'bg-green-50' : 'bg-white'
                  }`}
                >
                  <View className="flex-row items-center justify-between">
                    <Text className={`text-sm ${value === item.value ? 'text-[#1c4233] font-semibold' : 'text-gray-900'}`}>
                      {item.label}
                    </Text>
                    {value === item.value && (
                      <Icon name="check" size={20} color="#1c4233" />
                    )}
                  </View>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}


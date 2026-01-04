import React, { useState } from 'react';
import { View, TouchableOpacity, Modal, FlatList } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Business } from '../../services/business.service';

interface TransactionFiltersProps {
  businesses: Business[];
  selectedBusinessId: string;
  onBusinessChange: (businessId: string) => void;
}

export const TransactionFilters: React.FC<TransactionFiltersProps> = ({
  businesses,
  selectedBusinessId,
  onBusinessChange,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const selectedBusiness = businesses.find(b => b.id === selectedBusinessId);

  const handleSelect = (businessId: string) => {
    onBusinessChange(businessId);
    setModalVisible(false);
  };

  return (
    <>
      <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-2">
          Filter by Business
        </Text>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          className="bg-gray-50 border border-gray-200 rounded-lg pl-3 pr-3 py-2.5 flex-row items-center justify-between"
        >
          <View className="flex-row items-center flex-1">
            <Icon name="store-outline" size={18} color="#9ca3af" />
            <Text className="text-gray-900 ml-2 text-sm flex-1" numberOfLines={1}>
              {selectedBusiness ? selectedBusiness.name : 'All Businesses'}
            </Text>
          </View>
          <Icon name="chevron-down" size={18} color="#9ca3af" />
        </TouchableOpacity>
      </View>

      {/* Business Selection Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[70%]">
            {/* Header */}
            <View className="flex-row justify-between items-center p-4 border-b border-gray-200">
              <Text className="text-lg font-bold text-gray-900">Select Business</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Icon name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {/* Business List */}
            <FlatList
              data={[{ id: '', name: 'All Businesses' }, ...businesses]}
              keyExtractor={(item) => item.id || 'all'}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => handleSelect(item.id)}
                  className={`px-4 py-3 border-b border-gray-100 ${
                    selectedBusinessId === item.id ? 'bg-primary/5' : 'bg-white'
                  }`}
                >
                  <View className="flex-row items-center justify-between">
                    <Text className="text-sm text-gray-900 flex-1">{item.name}</Text>
                    {selectedBusinessId === item.id && (
                      <Icon name="check-circle" size={20} color="#1c4233" />
                    )}
                  </View>
                </TouchableOpacity>
              )}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

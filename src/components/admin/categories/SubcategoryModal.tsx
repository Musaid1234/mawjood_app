import React from 'react';
import { View, Modal, ScrollView, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Category } from '../../../services/category.service';
import { format } from 'date-fns';

interface SubcategoryModalProps {
  visible: boolean;
  onClose: () => void;
  category: Category | null;
  onAddSubcategory: (parent: Category) => void;
  onEditSubcategory: (subcategory: Category) => void;
  onDeleteSubcategory: (subcategoryId: string) => void;
}

export default function SubcategoryModal({
  visible,
  onClose,
  category,
  onAddSubcategory,
  onEditSubcategory,
  onDeleteSubcategory,
}: SubcategoryModalProps) {
  const subcategories = (category?.subcategories || [])
    .slice()
    .sort((a, b) => a.order - b.order);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[90%]">
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <Text className="text-xl font-bold text-gray-900">
              {category ? `Subcategories of ${category.name}` : 'Subcategories'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <View className="p-4 border-b border-gray-200">
            <TouchableOpacity
              onPress={() => category && onAddSubcategory(category)}
              disabled={!category}
              className="bg-[#1c4233] rounded-lg py-3 items-center"
            >
              <Text className="text-white font-medium">Add Subcategory</Text>
            </TouchableOpacity>
          </View>

          <ScrollView 
            className="p-4" 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            {subcategories.length === 0 ? (
              <View className="border border-dashed border-gray-300 rounded-lg p-8 items-center">
                <Icon name="folder-off" size={48} color="#d1d5db" />
                <Text className="text-gray-500 mt-3 text-center">
                  No subcategories found for this category.
                </Text>
              </View>
            ) : (
              <View className="gap-3">
                {subcategories.map((sub) => (
                  <View
                    key={sub.id}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <View className="flex-row items-center justify-between mb-2">
                      <View className="flex-1">
                        <Text className="font-semibold text-gray-900">{sub.name}</Text>
                        <Text className="text-sm text-gray-500">/{sub.slug}</Text>
                      </View>
                      <View className="flex-row gap-2">
                        <TouchableOpacity
                          onPress={() => onEditSubcategory(sub)}
                          className="border border-gray-200 rounded-lg px-3 py-2"
                        >
                          <Icon name="pencil" size={16} color="#1c4233" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => onDeleteSubcategory(sub.id)}
                          className="border border-red-200 rounded-lg px-3 py-2"
                        >
                          <Icon name="delete" size={16} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                    <View className="flex-row items-center gap-4">
                      <View className="flex-row items-center gap-1">
                        <Icon name="numeric" size={12} color="#9ca3af" />
                        <Text className="text-xs text-gray-600">Order {sub.order}</Text>
                      </View>
                      {sub.createdAt && (
                        <View className="flex-row items-center gap-1">
                          <Icon name="calendar-outline" size={12} color="#9ca3af" />
                          <Text className="text-xs text-gray-500">
                            {format(new Date(sub.createdAt), 'MMM dd, yyyy')}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}


import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, ScrollView, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../../common/Text';
import { Category } from '../../../../services/category.service';

interface BusinessSection {
  title: string;
  categoryIds: string[];
  order: number;
}

interface BusinessSectionsSectionProps {
  businessSections: BusinessSection[];
  categories: Category[];
  onBusinessSectionsChange: (sections: BusinessSection[]) => void;
}

export default function BusinessSectionsSection({
  businessSections,
  categories,
  onBusinessSectionsChange,
}: BusinessSectionsSectionProps) {
  const [categoryModalVisible, setCategoryModalVisible] = useState<number | null>(null);

  const addSection = () => {
    onBusinessSectionsChange([
      ...businessSections,
      {
        title: '',
        categoryIds: [],
        order: businessSections.length,
      },
    ]);
  };

  const removeSection = (index: number) => {
    onBusinessSectionsChange(businessSections.filter((_, i) => i !== index));
  };

  const updateSection = (index: number, field: keyof BusinessSection, value: any) => {
    const newSections = [...businessSections];
    newSections[index] = { ...newSections[index], [field]: value };
    onBusinessSectionsChange(newSections);
  };

  const toggleCategory = (sectionIndex: number, categoryId: string) => {
    const section = businessSections[sectionIndex];
    const newCategoryIds = section.categoryIds.includes(categoryId)
      ? section.categoryIds.filter((id) => id !== categoryId)
      : [...section.categoryIds, categoryId];
    updateSection(sectionIndex, 'categoryIds', newCategoryIds);
  };

  const getAllCategories = (): Category[] => {
    const allCategories: Category[] = [];
    categories.forEach((cat) => {
      allCategories.push(cat);
      if (cat.subcategories) {
        allCategories.push(...cat.subcategories);
      }
    });
    return allCategories;
  };

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-bold text-gray-900">Business Sections</Text>
        <TouchableOpacity
          onPress={addSection}
          className="bg-[#1c4233] rounded-lg px-3 py-2"
        >
          <Icon name="plus" size={18} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {businessSections.map((section, index) => {
          const selectedCategories = getAllCategories().filter((c) =>
            section.categoryIds.includes(c.id)
          );
          return (
            <View key={index} className="mb-4 p-3 bg-gray-50 rounded-lg">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="font-semibold text-gray-900">Section {index + 1}</Text>
                <TouchableOpacity
                  onPress={() => removeSection(index)}
                  className="bg-red-500 rounded-lg p-2"
                >
                  <Icon name="delete" size={16} color="white" />
                </TouchableOpacity>
              </View>

              <View className="gap-3">
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-1">
                    Title <Text className="text-red-500">*</Text>
                  </Text>
                  <TextInput
                    className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                    placeholder="e.g., Restaurants, Hotels"
                    value={section.title}
                    onChangeText={(value) => updateSection(index, 'title', value)}
                  />
                </View>

                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-1">Categories</Text>
                  {selectedCategories.length > 0 && (
                    <View className="flex-row flex-wrap gap-2 mb-2">
                      {selectedCategories.map((cat) => (
                        <TouchableOpacity
                          key={cat.id}
                          onPress={() => toggleCategory(index, cat.id)}
                          className="bg-[#1c4233]/10 px-3 py-1.5 rounded-full flex-row items-center gap-2"
                        >
                          <Text className="text-sm text-[#1c4233] font-medium">{cat.name}</Text>
                          <Icon name="close" size={14} color="#1c4233" />
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                  <TouchableOpacity
                    onPress={() => setCategoryModalVisible(index)}
                    className="border border-gray-300 rounded-lg px-3 py-2 flex-row items-center justify-between"
                  >
                    <Text className="text-gray-700">
                      {selectedCategories.length
                        ? `${selectedCategories.length} categor${selectedCategories.length === 1 ? 'y' : 'ies'} selected`
                        : 'Select categories'}
                    </Text>
                    <Icon name="chevron-down" size={20} color="#6b7280" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Category Selection Modal */}
              <Modal
                visible={categoryModalVisible === index}
                animationType="slide"
                transparent
              >
                <View className="flex-1 bg-black/50 justify-end">
                  <View className="bg-white rounded-t-3xl max-h-[80%]">
                    <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
                      <Text className="text-xl font-bold text-gray-900">Select Categories</Text>
                      <TouchableOpacity onPress={() => setCategoryModalVisible(null)}>
                        <Icon name="close" size={24} color="#6b7280" />
                      </TouchableOpacity>
                    </View>
                    <ScrollView className="p-4" showsVerticalScrollIndicator={false}>
                      {getAllCategories().map((category) => {
                        const isSelected = section.categoryIds.includes(category.id);
                        return (
                          <TouchableOpacity
                            key={category.id}
                            onPress={() => toggleCategory(index, category.id)}
                            className={`flex-row items-center justify-between p-3 mb-2 rounded-lg border ${
                              isSelected ? 'bg-[#1c4233]/10 border-[#1c4233]' : 'bg-gray-50 border-gray-200'
                            }`}
                          >
                            <Text className="font-medium text-gray-900">{category.name}</Text>
                            {isSelected && <Icon name="check-circle" size={20} color="#1c4233" />}
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  </View>
                </View>
              </Modal>
            </View>
          );
        })}
      </ScrollView>

      {businessSections.length === 0 && (
        <View className="py-8 items-center">
          <Icon name="briefcase-outline" size={48} color="#d1d5db" />
          <Text className="text-gray-500 mt-3 text-center">No business sections added</Text>
          <Text className="text-xs text-gray-400 mt-1 text-center">Click the + button to add sections</Text>
        </View>
      )}
    </View>
  );
}


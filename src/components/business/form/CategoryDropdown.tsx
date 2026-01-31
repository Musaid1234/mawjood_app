import React, { useState, useRef, useEffect } from 'react';
import { View, TextInput, TouchableOpacity, Modal, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';

interface CategoryDropdownProps {
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  categories: any[];
}

const CategoryDropdown: React.FC<CategoryDropdownProps> = ({
  value,
  onChange,
  onBlur,
  error,
  categories,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Find selected category - check both main categories and subcategories
  const findSelectedCategory = () => {
    if (!value) return null;
    
    // Check main categories
    const mainCategory = categories.find((cat) => cat.id === value);
    if (mainCategory) return mainCategory;
    
    // Check subcategories
    for (const cat of categories) {
      if (cat.subcategories) {
        const subCategory = cat.subcategories.find((sub: any) => sub.id === value);
        if (subCategory) return { ...subCategory, isSubcategory: true, parentName: cat.name };
      }
    }
    
    return null;
  };

  const selectedCategory = findSelectedCategory();
  
  const filteredCategories = categories.filter(
    (cat) =>
      !searchQuery ||
      cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (cat.subcategories &&
        cat.subcategories.some((sub: any) =>
          sub.name.toLowerCase().includes(searchQuery.toLowerCase())
        ))
  );

  const handleSelect = (categoryId: string) => {
    onChange(categoryId);
    setIsOpen(false);
    setSearchQuery('');
    onBlur();
  };

  const renderCategoryItem = ({ item }: { item: any }) => {
    const hasSubcategories = item.subcategories && item.subcategories.length > 0;
    
    return (
      <View>
        <TouchableOpacity
          onPress={() => handleSelect(item.id)}
          className={`p-3 border-b border-gray-100 ${
            value === item.id ? 'bg-[#1c4233]/10' : 'bg-white'
          }`}
          style={{
            backgroundColor: value === item.id ? 'rgba(28, 66, 51, 0.1)' : '#fff',
          }}
        >
          <Text className={`${value === item.id ? 'font-semibold text-[#1c4233]' : 'text-gray-900'}`}>
            {item.name}
          </Text>
        </TouchableOpacity>
        {hasSubcategories &&
          item.subcategories.map((sub: any) => (
            <TouchableOpacity
              key={sub.id}
              onPress={() => handleSelect(sub.id)}
              className={`p-3 pl-6 border-b border-gray-100 ${
                value === sub.id ? 'bg-[#1c4233]/10' : 'bg-gray-50'
              }`}
              style={{
                backgroundColor: value === sub.id ? 'rgba(28, 66, 51, 0.1)' : '#f9fafb',
              }}
            >
              <Text className={`${value === sub.id ? 'font-semibold text-[#1c4233]' : 'text-gray-700'}`}>
                └ {sub.name}
              </Text>
            </TouchableOpacity>
          ))}
      </View>
    );
  };

  return (
    <View>
      <Text className="text-sm font-medium text-gray-700 mb-2">
        Category <Text className="text-red-500">*</Text>
      </Text>
      <TouchableOpacity
        onPress={() => setIsOpen(true)}
        className={`px-4 py-3 border rounded-lg flex-row items-center justify-between ${
          error ? 'border-red-500' : 'border-gray-300'
        }`}
        style={{
          borderColor: error ? '#ef4444' : '#d1d5db',
          backgroundColor: '#fff',
        }}
      >
        <Text className={selectedCategory ? 'text-gray-900' : 'text-gray-500'}>
          {selectedCategory 
            ? (selectedCategory as any).isSubcategory 
              ? `${(selectedCategory as any).parentName} - ${selectedCategory.name}`
              : selectedCategory.name
            : 'Select Category'}
        </Text>
        <Icon name="chevron-down" size={20} color="#6b7280" />
      </TouchableOpacity>
      {error && <Text className="mt-1 text-sm text-red-600">{error}</Text>}

      <Modal
        visible={isOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsOpen(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[80%]">
            <View className="p-4 border-b border-gray-200">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-lg font-bold text-gray-900">Select Category</Text>
                <TouchableOpacity onPress={() => setIsOpen(false)}>
                  <Icon name="close" size={24} color="#6b7280" />
                </TouchableOpacity>
              </View>
              <View className="flex-row items-center bg-gray-100 rounded-lg px-3">
                <Icon name="magnify" size={20} color="#9ca3af" />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search categories..."
                  placeholderTextColor="#9ca3af"
                  className="flex-1 py-2 px-2 text-gray-900"
                />
              </View>
            </View>
            <FlatList
              data={filteredCategories}
              keyExtractor={(item) => item.id}
              renderItem={renderCategoryItem}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default CategoryDropdown;


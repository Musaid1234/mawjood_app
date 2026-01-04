import React, { useState, useEffect } from 'react';
import { View, Modal, TextInput, TouchableOpacity, Alert, ScrollView, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Category, categoryService } from '../../../services/category.service';
import { launchImageLibrary, ImagePickerResponse, MediaType } from 'react-native-image-picker';
import CustomPicker from '../users/CustomPicker';

interface CategoryModalProps {
  visible: boolean;
  onClose: () => void;
  category?: Category | null;
  defaultParentId?: string | null;
  onSuccess: () => void;
}

export default function CategoryModal({
  visible,
  onClose,
  category,
  defaultParentId = null,
  onSuccess,
}: CategoryModalProps) {
  const isEditMode = !!category;
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    order: '',
    parentId: '',
  });
  const [iconUri, setIconUri] = useState<string | null>(null);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [parentCategories, setParentCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      loadParentCategories();
      if (isEditMode && category) {
        setFormData({
          name: category.name || '',
          slug: category.slug || '',
          description: category.description || '',
          order: category.order?.toString() || '',
          parentId: category.parentId || '',
        });
        setIconUri(category.icon);
        setImageUri(category.image);
      } else {
        resetForm();
      }
    }
  }, [visible, category, isEditMode]);

  const loadParentCategories = async () => {
    try {
      const categories = await categoryService.fetchCategories(1, 100);
      setParentCategories(categories.filter((cat) => cat.id !== category?.id));
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      description: '',
      order: '',
      parentId: defaultParentId || '',
    });
    setIconUri(null);
    setImageUri(null);
  };

  useEffect(() => {
    if (!isEditMode && formData.name) {
      const generatedSlug = formData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setFormData((prev) => ({ ...prev, slug: generatedSlug }));
    }
  }, [formData.name, isEditMode]);

  const pickImage = (type: 'icon' | 'image') => {
    launchImageLibrary(
      {
        mediaType: 'photo' as MediaType,
        quality: 0.8,
        selectionLimit: 1,
      },
      (response: ImagePickerResponse) => {
        if (response.didCancel || !response.assets || response.assets.length === 0) {
          return;
        }
        const uri = response.assets[0].uri;
        if (uri) {
          if (type === 'icon') {
            setIconUri(uri);
          } else {
            setImageUri(uri);
          }
        }
      }
    );
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.slug) {
      Alert.alert('Error', 'Name and slug are required');
      return;
    }

    try {
      setLoading(true);
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('slug', formData.slug);
      if (formData.description) formDataToSend.append('description', formData.description);
      if (formData.order) formDataToSend.append('order', formData.order);
      if (formData.parentId) formDataToSend.append('parentId', formData.parentId);

      if (iconUri && !iconUri.startsWith('http')) {
        formDataToSend.append('icon', {
          uri: iconUri,
          type: 'image/jpeg',
          name: 'icon.jpg',
        } as any);
      }
      if (imageUri && !imageUri.startsWith('http')) {
        formDataToSend.append('image', {
          uri: imageUri,
          type: 'image/jpeg',
          name: 'image.jpg',
        } as any);
      }

      if (isEditMode && category) {
        await categoryService.updateCategory(category.id, formDataToSend);
      } else {
        await categoryService.createCategory(formDataToSend);
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save category');
    } finally {
      setLoading(false);
    }
  };

  const isSubcategory = (isEditMode && category?.parentId) || (!isEditMode && defaultParentId);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[90%]">
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <Text className="text-xl font-bold text-gray-900">
              {isEditMode
                ? isSubcategory ? 'Edit Sub Category' : 'Edit Category'
                : isSubcategory ? 'Add Sub Category' : 'Add Category'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView 
            className="p-4" 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            <View className="gap-4">
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">
                  Category Name <Text className="text-red-500">*</Text>
                </Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                  placeholder="e.g., Restaurants, Healthcare"
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                />
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">
                  Slug <Text className="text-red-500">*</Text>
                </Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                  placeholder="e.g., restaurants"
                  value={formData.slug}
                  onChangeText={(text) => setFormData({ ...formData, slug: text })}
                  editable={isEditMode}
                />
                {!isEditMode && (
                  <Text className="text-xs text-gray-500 mt-1">
                    Slug will be auto-generated from name
                  </Text>
                )}
              </View>

              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Text className="text-sm font-medium text-gray-700 mb-1">Display Order</Text>
                  <TextInput
                    className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                    placeholder="0"
                    keyboardType="numeric"
                    value={formData.order}
                    onChangeText={(text) => setFormData({ ...formData, order: text })}
                  />
                </View>

                <View className="flex-1">
                  <Text className="text-sm font-medium text-gray-700 mb-1">Parent Category</Text>
                  <CustomPicker
                    value={formData.parentId || 'none'}
                    onValueChange={(value) => setFormData({ ...formData, parentId: value === 'none' ? '' : value })}
                    placeholder="Select parent"
                    items={[
                      { label: 'None (Top Level)', value: 'none' },
                      ...parentCategories.map((cat) => ({ label: cat.name, value: cat.id })),
                    ]}
                  />
                </View>
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">Description</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                  placeholder="Describe this category..."
                  multiline
                  numberOfLines={3}
                  value={formData.description}
                  onChangeText={(text) => setFormData({ ...formData, description: text })}
                />
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">Icon</Text>
                <View className="flex-row items-center gap-3">
                  {iconUri && (
                    <Image source={{ uri: iconUri }} className="w-16 h-16 rounded-lg" />
                  )}
                  <TouchableOpacity
                    onPress={() => pickImage('icon')}
                    className="flex-1 border-2 border-dashed border-gray-300 rounded-lg p-3 items-center"
                  >
                    <Icon name="upload" size={20} color="#6b7280" />
                    <Text className="text-sm text-gray-600 mt-1">
                      {iconUri ? 'Change Icon' : 'Upload Icon'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">Featured Image</Text>
                <View className="flex-row items-center gap-3">
                  {imageUri && (
                    <Image source={{ uri: imageUri }} className="w-24 h-24 rounded-lg" />
                  )}
                  <TouchableOpacity
                    onPress={() => pickImage('image')}
                    className="flex-1 border-2 border-dashed border-gray-300 rounded-lg p-3 items-center"
                  >
                    <Icon name="upload" size={20} color="#6b7280" />
                    <Text className="text-sm text-gray-600 mt-1">
                      {imageUri ? 'Change Image' : 'Upload Image'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>

          <View className="flex-row gap-3 p-4 border-t border-gray-200">
            <TouchableOpacity
              onPress={onClose}
              className="flex-1 border border-gray-200 rounded-lg py-3 items-center"
            >
              <Text className="text-gray-700 font-medium">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={loading}
              className="flex-1 bg-[#1c4233] rounded-lg py-3 items-center"
            >
              {loading ? (
                <Text className="text-white">Saving...</Text>
              ) : (
                <Text className="text-white font-medium">
                  {isEditMode ? 'Update' : 'Create'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}


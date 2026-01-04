import React, { useState, useEffect } from 'react';
import { View, ScrollView, TextInput, TouchableOpacity, Alert, Image, ActivityIndicator } from 'react-native';
import { Modal } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Blog, BlogCategory, blogService } from '../../../services/blog.service';
import { launchImageLibrary, ImagePickerResponse, MediaType } from 'react-native-image-picker';
import CustomPicker from '../users/CustomPicker';
import Toast from 'react-native-toast-message';

interface BlogFormProps {
  blog?: Blog | null;
  onSubmit: (formData: FormData) => Promise<void>;
  isSubmitting: boolean;
  onCancel?: () => void;
}

export default function BlogForm({ blog, onSubmit, isSubmitting, onCancel }: BlogFormProps) {
  const isEditMode = !!blog;
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [content, setContent] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED' | 'SCHEDULED'>('DRAFT');
  const [scheduledAt, setScheduledAt] = useState<string>('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategorySlug, setNewCategorySlug] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [categorySelectionModalVisible, setCategorySelectionModalVisible] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadCategories();
    if (isEditMode && blog) {
      setTitle(blog.title);
      setSlug(blog.slug);
      setContent(blog.content);
      setMetaTitle(blog.metaTitle || '');
      setMetaDescription(blog.metaDescription || '');
      const rawStatus = (blog as any).status as 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | undefined;
      const initialStatus = rawStatus || (blog.published ? 'PUBLISHED' : 'DRAFT');
      setStatus(initialStatus);
      if (blog.scheduledAt) {
        const date = new Date(blog.scheduledAt);
        setScheduledAt(date.toISOString().slice(0, 16));
      }
      if (blog.image) setImageUri(blog.image);
      if (blog.categories) {
        setSelectedCategories(blog.categories.map((c) => c.id));
      }
    }
  }, [blog, isEditMode]);

  useEffect(() => {
    if (!isEditMode && title) {
      const generatedSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setSlug(generatedSlug);
    }
  }, [title, isEditMode]);

  const loadCategories = async () => {
    try {
      setLoadingCategories(true);
      const result = await blogService.getCategories();
      setCategories(result.sort((a, b) => a.name.localeCompare(b.name)));
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to load categories' });
    } finally {
      setLoadingCategories(false);
    }
  };

  const pickImage = () => {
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
          setImageUri(uri);
        }
      }
    );
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      Alert.alert('Error', 'Category name is required');
      return;
    }

    const trimmedSlug = newCategorySlug.trim() || newCategoryName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    try {
      setCreatingCategory(true);
      const created = await blogService.createCategory({
        name: newCategoryName.trim(),
        slug: trimmedSlug,
        description: newCategoryDescription.trim() || undefined,
      });
      await loadCategories();
      setSelectedCategories((prev) => [...prev, created.id]);
      setCategoryModalVisible(false);
      setNewCategoryName('');
      setNewCategorySlug('');
      setNewCategoryDescription('');
      Toast.show({ type: 'success', text1: 'Success', text2: 'Category created successfully' });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create category');
    } finally {
      setCreatingCategory(false);
    }
  };

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId) ? prev.filter((id) => id !== categoryId) : [...prev, categoryId]
    );
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = 'Title is required';
    if (!slug.trim()) newErrors.slug = 'Slug is required';
    if (!content.trim()) newErrors.content = 'Content is required';
    if (status === 'SCHEDULED' && !scheduledAt) {
      newErrors.scheduledAt = 'Please select a schedule date and time';
    }
    if (selectedCategories.length === 0) newErrors.categories = 'Select at least one category';
    if (metaTitle && metaTitle.length > 60) {
      newErrors.metaTitle = 'Meta title should not exceed 60 characters';
    }
    if (metaDescription && metaDescription.length > 160) {
      newErrors.metaDescription = 'Meta description should not exceed 160 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('slug', slug.trim());
      formData.append('content', content);
      const publishFlag = status === 'PUBLISHED' || status === 'SCHEDULED';
      formData.append('published', publishFlag.toString());
      formData.append('status', status);
      if (status === 'SCHEDULED' && scheduledAt) {
        formData.append('scheduledAt', new Date(scheduledAt).toISOString());
      }
      formData.append('categoryIds', JSON.stringify(selectedCategories));

      if (metaTitle) formData.append('metaTitle', metaTitle);
      if (metaDescription) formData.append('metaDescription', metaDescription);
      if (imageUri && !imageUri.startsWith('http')) {
        formData.append('image', {
          uri: imageUri,
          type: 'image/jpeg',
          name: 'image.jpg',
        } as any);
      }

      await onSubmit(formData);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save blog');
    }
  };

  const selectedCategoryNames = categories
    .filter((c) => selectedCategories.includes(c.id))
    .map((c) => c.name);

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
      <View className="px-4 gap-4">
        {/* Title & Slug */}
        <View className="bg-white rounded-lg border border-gray-200 p-4">
          <Text className="text-lg font-bold text-gray-900 mb-4">Basic Information</Text>
          <View className="gap-4">
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-1">
                Title <Text className="text-red-500">*</Text>
              </Text>
              <TextInput
                className={`bg-gray-50 border rounded-lg px-3 py-2 text-gray-900 ${errors.title ? 'border-red-500' : 'border-gray-200'}`}
                placeholder="e.g., How to Start a Business"
                value={title}
                onChangeText={setTitle}
              />
              {errors.title && <Text className="text-sm text-red-600 mt-1">{errors.title}</Text>}
            </View>
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-1">
                Slug <Text className="text-red-500">*</Text>
              </Text>
              <TextInput
                className={`bg-gray-50 border rounded-lg px-3 py-2 text-gray-900 ${errors.slug ? 'border-red-500' : 'border-gray-200'}`}
                placeholder="e.g., how-to-start-a-business"
                value={slug}
                onChangeText={setSlug}
                editable={!isEditMode}
              />
              {errors.slug && <Text className="text-sm text-red-600 mt-1">{errors.slug}</Text>}
              {!isEditMode && (
                <Text className="text-xs text-gray-500 mt-1">
                  URL-friendly version (lowercase, hyphens only)
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Categories */}
        <View className="bg-white rounded-lg border border-gray-200 p-4">
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-1">
              <Text className="text-lg font-bold text-gray-900">Categories</Text>
              <Text className="text-sm text-gray-500 mt-1">
                Select one or more categories
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setCategoryModalVisible(true)}
              className="bg-[#1c4233] rounded-lg px-3 py-2"
            >
              <Icon name="plus" size={18} color="white" />
            </TouchableOpacity>
          </View>

          {selectedCategoryNames.length > 0 && (
            <View className="flex-row flex-wrap gap-2 mb-3">
              {selectedCategoryNames.map((name, index) => {
                const categoryId = categories.find((c) => c.name === name)?.id;
                return (
                  <TouchableOpacity
                    key={categoryId || index}
                    onPress={() => categoryId && toggleCategory(categoryId)}
                    className="bg-[#1c4233]/10 px-3 py-1.5 rounded-full flex-row items-center gap-2"
                  >
                    <Text className="text-sm text-[#1c4233] font-medium">{name}</Text>
                    <Icon name="close" size={14} color="#1c4233" />
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <TouchableOpacity
            onPress={() => setCategorySelectionModalVisible(true)}
            className="border border-gray-300 rounded-lg px-3 py-2 flex-row items-center justify-between"
          >
            <Text className="text-gray-700">
              {selectedCategories.length
                ? `${selectedCategories.length} categor${selectedCategories.length === 1 ? 'y' : 'ies'} selected`
                : 'Select categories'}
            </Text>
            <Icon name="chevron-down" size={20} color="#6b7280" />
          </TouchableOpacity>
          {errors.categories && <Text className="text-sm text-red-600 mt-1">{errors.categories}</Text>}
        </View>

        {/* Content */}
        <View className="bg-white rounded-lg border border-gray-200 p-4">
          <Text className="text-lg font-bold text-gray-900 mb-4">Content</Text>
          <TextInput
            className={`bg-gray-50 border rounded-lg px-3 py-2 text-gray-900 min-h-[200px] ${errors.content ? 'border-red-500' : 'border-gray-200'}`}
            placeholder="Write your blog content..."
            multiline
            textAlignVertical="top"
            value={content}
            onChangeText={setContent}
          />
          {errors.content && <Text className="text-sm text-red-600 mt-1">{errors.content}</Text>}
        </View>

        {/* Image Upload */}
        <View className="bg-white rounded-lg border border-gray-200 p-4">
          <Text className="text-lg font-bold text-gray-900 mb-4">Featured Image</Text>
          {imageUri && (
            <View className="relative mb-3">
              <Image source={{ uri: imageUri }} className="w-full h-48 rounded-lg" resizeMode="cover" />
              <TouchableOpacity
                onPress={() => setImageUri(null)}
                className="absolute top-2 right-2 bg-red-500 rounded-full p-2"
              >
                <Icon name="close" size={16} color="white" />
              </TouchableOpacity>
            </View>
          )}
          <TouchableOpacity
            onPress={pickImage}
            className="border-2 border-dashed border-gray-300 rounded-lg p-4 items-center"
          >
            <Icon name="upload" size={32} color="#6b7280" />
            <Text className="text-sm text-gray-600 mt-2">
              {imageUri ? 'Change Image' : 'Upload Image'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* SEO */}
        <View className="bg-white rounded-lg border border-gray-200 p-4">
          <Text className="text-lg font-bold text-gray-900 mb-4">SEO Settings</Text>
          <View className="gap-4">
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-1">Meta Title</Text>
              <TextInput
                className={`bg-gray-50 border rounded-lg px-3 py-2 text-gray-900 ${errors.metaTitle ? 'border-red-500' : 'border-gray-200'}`}
                placeholder="SEO title (max 60 characters)"
                maxLength={60}
                value={metaTitle}
                onChangeText={setMetaTitle}
              />
              {errors.metaTitle && <Text className="text-sm text-red-600 mt-1">{errors.metaTitle}</Text>}
              <Text className="text-xs text-gray-500 mt-1">{metaTitle.length}/60 characters</Text>
            </View>
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-1">Meta Description</Text>
              <TextInput
                className={`bg-gray-50 border rounded-lg px-3 py-2 text-gray-900 min-h-[80px] ${errors.metaDescription ? 'border-red-500' : 'border-gray-200'}`}
                placeholder="SEO description (max 160 characters)"
                multiline
                textAlignVertical="top"
                maxLength={160}
                value={metaDescription}
                onChangeText={setMetaDescription}
              />
              {errors.metaDescription && <Text className="text-sm text-red-600 mt-1">{errors.metaDescription}</Text>}
              <Text className="text-xs text-gray-500 mt-1">{metaDescription.length}/160 characters</Text>
            </View>
          </View>
        </View>

        {/* Publish Status */}
        <View className="bg-white rounded-lg border border-gray-200 p-4">
          <Text className="text-lg font-bold text-gray-900 mb-4">Publish Status</Text>
          <View className="gap-4">
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-1">Status</Text>
              <CustomPicker
                value={status}
                onValueChange={(value: string) => {
                  const newStatus = value as 'DRAFT' | 'PUBLISHED' | 'SCHEDULED';
                  setStatus(newStatus);
                  if (newStatus !== 'SCHEDULED') {
                    setScheduledAt('');
                  }
                }}
                placeholder="Select status"
                items={[
                  { label: 'Draft', value: 'DRAFT' },
                  { label: 'Published', value: 'PUBLISHED' },
                  { label: 'Schedule', value: 'SCHEDULED' },
                ]}
              />
            </View>
            {status === 'SCHEDULED' && (
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">
                  Schedule Date & Time <Text className="text-red-500">*</Text>
                </Text>
                <TextInput
                  className={`bg-gray-50 border rounded-lg px-3 py-2 text-gray-900 ${errors.scheduledAt ? 'border-red-500' : 'border-gray-200'}`}
                  placeholder="YYYY-MM-DDTHH:mm"
                  value={scheduledAt}
                  onChangeText={setScheduledAt}
                />
                {errors.scheduledAt && <Text className="text-sm text-red-600 mt-1">{errors.scheduledAt}</Text>}
                <Text className="text-xs text-gray-500 mt-1">
                  Format: YYYY-MM-DDTHH:mm (e.g., 2024-12-25T14:30)
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Submit Buttons */}
        <View className="flex-row gap-3">
          {onCancel && (
            <TouchableOpacity
              onPress={onCancel}
              className="flex-1 border border-gray-200 rounded-lg py-3 items-center"
            >
              <Text className="text-gray-700 font-medium">Cancel</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={isSubmitting}
            className="flex-1 bg-[#1c4233] rounded-lg py-3 items-center"
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-medium">
                {isEditMode ? 'Update Blog' : 'Create Blog'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Category Selection Modal */}
      <CategorySelectionModal
        visible={categorySelectionModalVisible}
        categories={categories}
        selectedCategories={selectedCategories}
        onToggle={toggleCategory}
        onClose={() => setCategorySelectionModalVisible(false)}
      />

      {/* Create Category Modal */}
      <Modal visible={categoryModalVisible} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-center px-4">
          <View className="bg-white rounded-lg p-4">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-xl font-bold text-gray-900">Add Blog Category</Text>
              <TouchableOpacity onPress={() => setCategoryModalVisible(false)}>
                <Icon name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View className="gap-4">
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-1">
                    Category Name <Text className="text-red-500">*</Text>
                  </Text>
                  <TextInput
                    className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                    placeholder="e.g., Entrepreneurship"
                    value={newCategoryName}
                    onChangeText={(text) => {
                      setNewCategoryName(text);
                      if (!newCategorySlug) {
                        setNewCategorySlug(
                          text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
                        );
                      }
                    }}
                  />
                </View>
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-1">
                    Slug <Text className="text-red-500">*</Text>
                  </Text>
                  <TextInput
                    className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                    placeholder="e.g., entrepreneurship"
                    value={newCategorySlug}
                    onChangeText={setNewCategorySlug}
                  />
                </View>
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-1">Description</Text>
                  <TextInput
                    className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900 min-h-[80px]"
                    placeholder="Optional description"
                    multiline
                    textAlignVertical="top"
                    value={newCategoryDescription}
                    onChangeText={setNewCategoryDescription}
                  />
                </View>
              </View>
            </ScrollView>
            <View className="flex-row gap-3 mt-4">
              <TouchableOpacity
                onPress={() => setCategoryModalVisible(false)}
                className="flex-1 border border-gray-200 rounded-lg py-3 items-center"
              >
                <Text className="text-gray-700 font-medium">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCreateCategory}
                disabled={creatingCategory}
                className="flex-1 bg-[#1c4233] rounded-lg py-3 items-center"
              >
                {creatingCategory ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white font-medium">Create</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

// Category Selection Modal Component
interface CategorySelectionModalProps {
  visible: boolean;
  categories: BlogCategory[];
  selectedCategories: string[];
  onToggle: (categoryId: string) => void;
  onClose: () => void;
}

function CategorySelectionModal({
  visible,
  categories,
  selectedCategories,
  onToggle,
  onClose,
}: CategorySelectionModalProps) {
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[80%]">
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <Text className="text-xl font-bold text-gray-900">Select Categories</Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>
          <View className="p-4 border-b border-gray-200">
            <View className="relative">
              <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
                <Icon name="magnify" size={20} color="#9ca3af" />
              </View>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-gray-900"
                placeholder="Search categories..."
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>
          <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
            {filteredCategories.length === 0 ? (
              <View className="py-8 items-center">
                <Text className="text-gray-500">No categories found</Text>
              </View>
            ) : (
              filteredCategories.map((category) => {
                const isSelected = selectedCategories.includes(category.id);
                return (
                  <TouchableOpacity
                    key={category.id}
                    onPress={() => onToggle(category.id)}
                    className={`flex-row items-center justify-between p-3 mb-2 rounded-lg border ${
                      isSelected ? 'bg-[#1c4233]/10 border-[#1c4233]' : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <View className="flex-1">
                      <Text className="font-medium text-gray-900">{category.name}</Text>
                      {category.description && (
                        <Text className="text-xs text-gray-500 mt-1">{category.description}</Text>
                      )}
                    </View>
                    {isSelected && <Icon name="check-circle" size={20} color="#1c4233" />}
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}


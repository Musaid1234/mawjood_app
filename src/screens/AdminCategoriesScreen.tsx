import React, { useState } from 'react';
import { View, ScrollView, RefreshControl, TouchableOpacity, StatusBar, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator } from 'react-native-paper';

import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { categoryService, Category, CategoryResponse } from '../services/category.service';
import CategoryCard from '../components/admin/categories/CategoryCard';
import CategoryModal from '../components/admin/categories/CategoryModal';
import SubcategoryModal from '../components/admin/categories/SubcategoryModal';
import { Text } from '../components/common/Text';
import Toast from 'react-native-toast-message';

export default function AdminCategoriesScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [dialogParentId, setDialogParentId] = useState<string | null>(null);
  const [subDialogOpen, setSubDialogOpen] = useState(false);
  const [subcategoryParent, setSubcategoryParent] = useState<Category | null>(null);
  const limit = 10;

  const { data: categoriesResponse, isLoading, isRefetching, refetch } = useQuery({
    queryKey: ['adminCategories', searchInput, currentPage],
    queryFn: () => categoryService.fetchCategoriesWithPagination(currentPage, limit, searchInput),
    placeholderData: (previousData) => previousData,
  });

  const categories = categoriesResponse?.categories || [];
  const pagination = categoriesResponse?.pagination;

  const deleteMutation = useMutation({
    mutationFn: (categoryId: string) => categoryService.deleteCategory(categoryId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'Category deleted successfully' });
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to delete category' });
    },
  });

  const handleAdd = () => {
    setSelectedCategory(null);
    setDialogParentId(null);
    setDialogOpen(true);
  };

  const handleEdit = (category: Category) => {
    setSelectedCategory(category);
    setDialogParentId(category.parentId || null);
    setDialogOpen(true);
  };

  const handleDelete = (categoryId: string) => {
    Alert.alert('Delete Category', 'This action cannot be undone. This will permanently delete the category and remove all associated data.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteMutation.mutate(categoryId) },
    ]);
  };

  const handleManageSubcategories = (category: Category) => {
    setSubcategoryParent(category);
    setSubDialogOpen(true);
  };

  const handleAddSubcategory = (parent: Category) => {
    setSubDialogOpen(false);
    setSelectedCategory(null);
    setDialogParentId(parent.id);
    setDialogOpen(true);
  };

  const handleEditSubcategory = (subcategory: Category) => {
    setSelectedCategory(subcategory);
    setDialogParentId(subcategory.parentId || null);
    setSubDialogOpen(false);
    setTimeout(() => setDialogOpen(true), 100);
  };

  const handleDeleteSubcategory = (subcategoryId: string) => {
    setSubDialogOpen(false);
    handleDelete(subcategoryId);
  };

  const handleSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
  };

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchInput]);

  const BackButton = () => (
    <View className="absolute top-4 left-4 z-10">
      <TouchableOpacity onPress={() => navigation.goBack()} className="bg-white rounded-full p-2 shadow-md">
        <Icon name="arrow-left" size={24} color="#1c4233" />
      </TouchableOpacity>
    </View>
  );

  if (isLoading && categories.length === 0) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-primary-50">
        <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
        <BackButton />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#1c4233" />
          <Text className="text-gray-600 mt-4">Loading categories...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-primary-50">
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
      <BackButton />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} colors={['#1c4233']} />
        }
      >
        <View className="px-4 pt-6 pb-6">
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-1">
              <Text className="text-2xl font-bold text-gray-900 mb-1">
                Categories Management
              </Text>
              <Text className="text-sm text-gray-500">
                Manage all business categories and subcategories
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleAdd}
              className="bg-[#1c4233] rounded-lg px-4 py-2"
            >
              <Icon name="plus" size={20} color="white" />
            </TouchableOpacity>
          </View>

          <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
            <View className="relative">
              <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
                <Icon name="magnify" size={20} color="#9ca3af" />
              </View>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-gray-900"
                placeholder="Search by category name or slug..."
                placeholderTextColor="#9ca3af"
                value={searchInput}
                onChangeText={setSearchInput}
              />
            </View>
          </View>

          {isLoading ? (
            <View className="py-8 items-center">
              <ActivityIndicator size="large" color="#1c4233" />
            </View>
          ) : categories.length === 0 ? (
            <View className="bg-white rounded-lg border border-gray-200 p-8 items-center">
              <Icon name="folder-off" size={48} color="#d1d5db" />
              <Text className="text-gray-500 mt-3 text-center">No categories found</Text>
            </View>
          ) : (
            categories.map((category: Category) => (
              <CategoryCard
                key={category.id}
                category={category}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onManageSubcategories={handleManageSubcategories}
              />
            ))
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <View className="px-4 py-4 flex-row items-center justify-between">
              <Text className="text-sm text-gray-600">
                Page {pagination.page} of {pagination.totalPages}
              </Text>
              <View className="flex-row gap-2">
                <TouchableOpacity
                  onPress={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={pagination.page === 1 || isLoading}
                  className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
                >
                  <Text className="text-sm font-medium text-gray-700">Previous</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                  disabled={pagination.page >= pagination.totalPages || isLoading}
                  className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
                >
                  <Text className="text-sm font-medium text-gray-700">Next</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <CategoryModal
        visible={dialogOpen}
        onClose={() => { setDialogOpen(false); setSelectedCategory(null); setDialogParentId(null); }}
        category={selectedCategory}
        defaultParentId={dialogParentId}
        onSuccess={handleSuccess}
      />
      <SubcategoryModal
        visible={subDialogOpen}
        onClose={() => setSubDialogOpen(false)}
        category={subcategoryParent}
        onAddSubcategory={handleAddSubcategory}
        onEditSubcategory={handleEditSubcategory}
        onDeleteSubcategory={handleDeleteSubcategory}
      />
    </SafeAreaView>
  );
}


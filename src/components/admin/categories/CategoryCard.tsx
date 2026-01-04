import React, { useState } from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { format } from 'date-fns';
import { Category } from '../../../services/category.service';

interface CategoryCardProps {
  category: Category;
  onEdit: (category: Category) => void;
  onDelete: (categoryId: string) => void;
  onManageSubcategories: (category: Category) => void;
}

export default function CategoryCard({
  category,
  onEdit,
  onDelete,
  onManageSubcategories,
}: CategoryCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  const subcategoryCount = category._count?.subcategories || (category.subcategories ? category.subcategories.length : 0);
  const businessCount = category._count?.businesses || 0;

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-3">
      <View className="flex-row items-start gap-3">
        {/* Icon/Image */}
        {category.icon ? (
          <Image
            source={{ uri: category.icon }}
            className="w-16 h-16 rounded-lg"
            resizeMode="cover"
          />
        ) : category.image ? (
          <Image
            source={{ uri: category.image }}
            className="w-16 h-16 rounded-lg"
            resizeMode="cover"
          />
        ) : (
          <View className="w-16 h-16 rounded-lg bg-gray-200 items-center justify-center">
            <Icon name="folder" size={24} color="#9ca3af" />
          </View>
        )}

        <View className="flex-1">
          {/* Name and Slug */}
          <View className="flex-row items-center justify-between mb-1">
            <View className="flex-1">
              <Text className="font-semibold text-gray-900 text-base">
                {category.name}
              </Text>
              <Text className="text-xs text-gray-500">/{category.slug}</Text>
            </View>
            <TouchableOpacity
              onPress={() => setShowMenu(!showMenu)}
              className="p-2"
            >
              <Icon name="dots-vertical" size={20} color="#6b7280" />
            </TouchableOpacity>
          </View>

          {/* Description */}
          {category.description && (
            <Text className="text-sm text-gray-600 mb-2" numberOfLines={2}>
              {category.description}
            </Text>
          )}

          {/* Stats */}
          <View className="flex-row items-center gap-3 mb-2 flex-wrap">
            <View className="flex-row items-center gap-1">
              <Icon name="numeric" size={14} color="#6b7280" />
              <Text className="text-xs text-gray-600">Order: {category.order}</Text>
            </View>
            <View className="flex-row items-center gap-1">
              <Icon name="folder-multiple" size={14} color="#6b7280" />
              <TouchableOpacity onPress={() => onManageSubcategories(category)}>
                <Text className="text-xs text-[#1c4233] underline">
                  {subcategoryCount} sub
                </Text>
              </TouchableOpacity>
            </View>
            <View className="flex-row items-center gap-1 flex-1">
              <Icon name="store" size={14} color="#6b7280" />
              <Text className="text-xs text-gray-600" numberOfLines={1}>
                {businessCount} biz
              </Text>
            </View>
          </View>

          {/* Date */}
          {category.createdAt && (
            <View className="flex-row items-center gap-1">
              <Icon name="calendar-outline" size={12} color="#9ca3af" />
              <Text className="text-xs text-gray-500">
                {format(new Date(category.createdAt), 'MMM dd, yyyy')}
              </Text>
            </View>
          )}
        </View>
      </View>

      {showMenu && (
        <View className="mt-3 pt-3 border-t border-gray-200">
          <TouchableOpacity
            onPress={() => {
              onEdit(category);
              setShowMenu(false);
            }}
            className="flex-row items-center gap-2 py-2"
          >
            <Icon name="pencil-outline" size={18} color="#1c4233" />
            <Text className="text-sm text-gray-700">Edit Category</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              onDelete(category.id);
              setShowMenu(false);
            }}
            className="flex-row items-center gap-2 py-2"
          >
            <Icon name="delete-outline" size={18} color="#ef4444" />
            <Text className="text-sm text-red-600">Delete Category</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}


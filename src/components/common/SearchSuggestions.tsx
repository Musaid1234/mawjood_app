import React from 'react';
import { View, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export interface SearchResult {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  category?: { id: string; name: string; slug: string };
  city?: { id: string; name: string; slug: string };
  averageRating?: number;
  isVerified?: boolean;
}

interface SearchSuggestionsProps {
  visible: boolean;
  categories: SearchResult[];
  businesses: SearchResult[];
  loading: boolean;
  searchQuery: string;
  onCategoryPress: (slug: string) => void;
  onBusinessPress: (slug: string) => void;
  onClose: () => void;
}

export const SearchSuggestions: React.FC<SearchSuggestionsProps> = ({
  visible,
  categories,
  businesses,
  loading,
  searchQuery,
  onCategoryPress,
  onBusinessPress,
  onClose,
}) => {
  if (!visible) return null;

  const totalResults = categories.length + businesses.length;

  const renderCategoryItem = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity
      onPress={() => {
        onCategoryPress(item.slug);
        onClose();
      }}
      className="px-4 py-3 border-b border-gray-100 flex-row items-center active:bg-gray-50"
    >
      <View className="w-10 h-10 rounded-lg bg-primary-100 items-center justify-center mr-3">
        <Icon name="tag" size={20} color="#1c4233" />
      </View>
      <View className="flex-1">
        <Text className="font-semibold text-gray-800 text-base" numberOfLines={1}>
          {item.name}
        </Text>
        {item.description && (
          <Text className="text-xs text-gray-500 mt-1" numberOfLines={1}>
            {item.description}
          </Text>
        )}
      </View>
      <Icon name="chevron-right" size={20} color="#9ca3af" />
    </TouchableOpacity>
  );

  const renderBusinessItem = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity
      onPress={() => {
        onBusinessPress(item.slug);
        onClose();
      }}
      className="px-4 py-3 border-b border-gray-100 flex-row items-center active:bg-gray-50"
    >
      <View className="w-10 h-10 rounded-lg bg-blue-100 items-center justify-center mr-3">
        <Icon name="store" size={20} color="#1c4233" />
      </View>
      <View className="flex-1">
        <View className="flex-row items-center gap-2">
          <Text className="font-semibold text-gray-800 text-base" numberOfLines={1}>
            {item.name}
          </Text>
          {item.isVerified && (
            <View className="bg-green-500 rounded-full p-0.5">
              <Icon name="check" size={12} color="#ffffff" />
            </View>
          )}
        </View>
        <View className="flex-row items-center gap-2 mt-1">
          {item.category?.name && (
            <View className="flex-row items-center">
              <Text className="text-xs text-gray-500">{item.category.name}</Text>
            </View>
          )}
          {item.city?.name && (
            <View className="flex-row items-center">
              <Text className="text-xs text-gray-400 mx-1">•</Text>
              <Text className="text-xs text-gray-500">{item.city.name}</Text>
            </View>
          )}
          {item.averageRating && item.averageRating > 0 && (
            <View className="flex-row items-center">
              <Text className="text-xs text-gray-400 mx-1">•</Text>
              <View className="flex-row items-center gap-1">
                <Icon name="star" size={12} color="#fbbf24" />
                <Text className="text-xs text-gray-500">
                  {item.averageRating.toFixed(1)}
                </Text>
              </View>
            </View>
          )}
        </View>
      </View>
      <Icon name="chevron-right" size={20} color="#9ca3af" />
    </TouchableOpacity>
  );

  // Combine data with section markers
  const sectionData: Array<{ type: 'header' | 'category' | 'business'; data?: SearchResult; title?: string }> = [];
  
  if (categories.length > 0) {
    sectionData.push({ type: 'header', title: 'Categories' });
    categories.forEach((cat) => {
      sectionData.push({ type: 'category', data: cat });
    });
  }
  
  if (businesses.length > 0) {
    sectionData.push({ type: 'header', title: 'Businesses' });
    businesses.forEach((bus) => {
      sectionData.push({ type: 'business', data: bus });
    });
  }

  const renderItem = ({ item }: { item: typeof sectionData[0] }) => {
    if (item.type === 'header') {
      return (
        <View className="px-4 py-2.5 bg-gray-50 border-b border-gray-200">
          <Text className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
            {item.title}
          </Text>
        </View>
      );
    } else if (item.type === 'category' && item.data) {
      return renderCategoryItem({ item: item.data });
    } else if (item.type === 'business' && item.data) {
      return renderBusinessItem({ item: item.data });
    }
    return null;
  };

  return (
    <View
      className="bg-white shadow-xl border-2 max-h-96"
      style={{
        borderRadius: 12,
        borderColor: '#e5e7eb', // lighter border
        marginTop: 8,
        marginHorizontal: 4,
      }}
    >
      {loading ? (
        <View className="px-6 py-8 items-center">
          <ActivityIndicator size="small" color="#1c4233" />
        </View>
      ) : totalResults > 0 ? (
        <FlatList
          data={sectionData}
          renderItem={renderItem}
          keyExtractor={(item, index) => {
            if (item.type === 'header') return `header-${item.title}-${index}`;
            return `${item.type}-${item.data?.id}-${index}`;
          }}
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          style={{ maxHeight: 384 }}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View className="px-6 py-8 items-center">
          <Icon name="magnify" size={32} color="#9ca3af" />
          <Text className="text-gray-500 text-center mt-2">
            No results found for "{searchQuery}"
          </Text>
        </View>
      )}
    </View>
  );
};


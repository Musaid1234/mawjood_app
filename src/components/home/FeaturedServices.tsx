import React, { useEffect, useMemo } from 'react';
import { View, FlatList, TouchableOpacity, Image, ScrollView } from 'react-native';
import { Text } from '../common/Text';
import { useQuery } from '@tanstack/react-query';
import { settingsService, FeaturedSectionSettings } from '../../services/settings.service';
import { categoryService } from '../../services/category.service';
import { useCityStore } from '../../store/cityStore';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

type FeaturedServicesNavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface FeaturedServicesProps {
  onCategoryPress?: (slug: string) => void;
}

export const FeaturedServices: React.FC<FeaturedServicesProps> = ({
  onCategoryPress,
}) => {
  const navigation = useNavigation<FeaturedServicesNavigationProp>();
  const { selectedLocation, selectedCity } = useCityStore();

  const { data: siteSettings, isLoading } = useQuery({
    queryKey: ['site-settings'],
    queryFn: () => settingsService.fetchSiteSettings(),
    staleTime: 1000 * 60 * 10, // 10 minutes
  });

  // Fetch categories to get parent category slugs
  const { data: categories } = useQuery({
    queryKey: ['categories', 'all'],
    queryFn: () => categoryService.fetchCategories(1, 100),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Map featured sections with parent category slugs
  interface FeaturedSectionWithSlug extends FeaturedSectionSettings {
    parentCategorySlug?: string;
  }

  const featuredSections = useMemo<FeaturedSectionWithSlug[]>(() => {
    if (!siteSettings?.featuredSections || !categories) {
      return [];
    }

    return siteSettings.featuredSections.map((section: FeaturedSectionSettings) => {
      const parentCategory = section.parentCategoryId
        ? categories.find((cat) => cat.id === section.parentCategoryId)
        : null;

      return {
        ...section,
        parentCategorySlug: parentCategory?.slug,
      };
    });
  }, [siteSettings?.featuredSections, categories]);

  const handleServicePress = (slug: string, categoryId?: string) => {
    if (onCategoryPress) {
      onCategoryPress(slug);
    } else if (categoryId) {
      navigation.navigate('CategoryDetails', {
        categoryId,
        categorySlug: slug,
      });
    } else {
      navigation.navigate('CategoryDetails', {
        categoryId: '',
        categorySlug: slug,
      });
    }
  };

  const handleViewMore = (parentCategorySlug?: string) => {
    if (parentCategorySlug) {
      navigation.navigate('CategoryDetails', {
        categoryId: '',
        categorySlug: parentCategorySlug,
      });
    }
  };

  if (isLoading) {
    return null; // Or return a skeleton loader
  }

  if (!featuredSections || featuredSections.length === 0) {
    return null;
  }

  return (
    <View className="my-4">
      {featuredSections.map((section) => (
        <View key={section.id} className="mb-6">
          {/* Section Header */}
          <View className="flex-row justify-between items-center px-4 mb-3">
            <View className="flex-1">
              <Text className="text-lg font-bold text-gray-800">
                {section.title}
              </Text>
              {section.subtitle && (
                <Text className="text-xs text-gray-500 mt-1">
                  {section.subtitle}
                </Text>
              )}
            </View>
            {section.parentCategorySlug && (
              <TouchableOpacity
                onPress={() => handleViewMore(section.parentCategorySlug)}
                className="w-8 h-8 items-center justify-center"
              >
                <Icon name="chevron-right" size={24} color="#1c4233" />
              </TouchableOpacity>
            )}
          </View>

          {/* Services List */}
          {section.items && section.items.length > 0 && (
            <FlatList
              data={section.items}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => handleServicePress(item.slug, item.categoryId)}
                  className="mx-2"
                  style={{ width: 120 }}
                >
                  <View className="rounded-2xl overflow-hidden shadow-md bg-white">
                    {/* Image */}
                    <View className="relative h-40">
                      {item.image ? (
                        <Image
                          source={{ uri: item.image }}
                          style={{ width: '100%', height: '100%' }}
                          resizeMode="cover"
                        />
                      ) : (
                        <View className="w-full h-full bg-gray-200 items-center justify-center">
                          <Icon name="image-outline" size={40} color="#999999" />
                        </View>
                      )}
                      {/* Dark Overlay for text readability */}
                      <View 
                        className="absolute inset-0"
                        style={{
                          backgroundColor: 'rgba(0, 0, 0, 0.4)',
                        }}
                      />
                    </View>

                    {/* Text Overlay */}
                    <View className="absolute bottom-0 left-0 right-0 p-3">
                      <Text
                        className="text-white text-sm font-semibold mb-1"
                        numberOfLines={2}
                      >
                        {item.name}
                      </Text>
                      {item.description && (
                        <Text
                          className="text-white/80 text-xs"
                          numberOfLines={1}
                        >
                          {item.description}
                        </Text>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 12 }}
            />
          )}
        </View>
      ))}
    </View>
  );
};


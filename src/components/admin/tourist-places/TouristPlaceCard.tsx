import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { TouristPlace } from '../../../services/touristPlace.service';
import { format } from 'date-fns';

interface TouristPlaceCardProps {
  touristPlace: TouristPlace;
  onEdit: (touristPlace: TouristPlace) => void;
  onDelete: (placeId: string) => void;
}

export default function TouristPlaceCard({ touristPlace, onEdit, onDelete }: TouristPlaceCardProps) {
  const galleryImages = Array.isArray(touristPlace.galleryImages)
    ? touristPlace.galleryImages
    : touristPlace.galleryImages
      ? JSON.parse(touristPlace.galleryImages as any)
      : [];
  const firstImage = galleryImages.length > 0 ? galleryImages[0] : null;
  const attractionsCount = touristPlace._count?.attractions ?? (touristPlace.attractions?.length || 0);
  const businessSectionsCount = touristPlace._count?.businessSections ?? (touristPlace.businessSections?.length || 0);

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-3">
      <View className="flex-row gap-3">
        {/* Image */}
        <View className="w-20 h-20 rounded-lg overflow-hidden bg-gray-200">
          {firstImage ? (
            <Image source={{ uri: firstImage }} className="w-full h-full" resizeMode="cover" />
          ) : (
            <View className="w-full h-full items-center justify-center">
              <Icon name="image-off" size={24} color="#9ca3af" />
            </View>
          )}
        </View>

        {/* Content */}
        <View className="flex-1">
          <View className="flex-row items-start justify-between mb-1">
            <View className="flex-1">
              <Text className="font-semibold text-gray-900 text-base" numberOfLines={2}>
                {touristPlace.title}
              </Text>
              {touristPlace.subtitle && (
                <Text className="text-xs text-gray-500 mt-1" numberOfLines={1}>
                  {touristPlace.subtitle}
                </Text>
              )}
              <Text className="text-xs text-gray-400 mt-1">/{touristPlace.slug}</Text>
            </View>
            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => onEdit(touristPlace)}
                className="border border-gray-200 rounded-lg px-3 py-2"
              >
                <Icon name="pencil" size={16} color="#1c4233" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => onDelete(touristPlace.id)}
                className="border border-red-200 rounded-lg px-3 py-2"
              >
                <Icon name="delete" size={16} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>

          {/* City */}
          <View className="flex-row items-center gap-1 mb-2">
            <Icon name="map-marker" size={12} color="#6b7280" />
            <Text className="text-xs text-gray-600">{touristPlace.city?.name || 'N/A'}</Text>
          </View>

          {/* Status and Counts */}
          <View className="flex-row items-center gap-3 flex-wrap">
            <View
              className="px-2 py-1 rounded"
              style={{ backgroundColor: touristPlace.isActive ? '#10b98120' : '#ef444420' }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: touristPlace.isActive ? '#10b981' : '#ef4444' }}
              >
                {touristPlace.isActive ? 'Active' : 'Inactive'}
              </Text>
            </View>
            {attractionsCount > 0 && (
              <View className="flex-row items-center gap-1">
                <Icon name="star" size={12} color="#9ca3af" />
                <Text className="text-xs text-gray-500">{attractionsCount} attractions</Text>
              </View>
            )}
            {businessSectionsCount > 0 && (
              <View className="flex-row items-center gap-1">
                <Icon name="briefcase" size={12} color="#9ca3af" />
                <Text className="text-xs text-gray-500">{businessSectionsCount} sections</Text>
              </View>
            )}
            <View className="flex-row items-center gap-1">
              <Icon name="calendar-outline" size={12} color="#9ca3af" />
              <Text className="text-xs text-gray-500">
                {format(new Date(touristPlace.createdAt), 'MMM dd, yyyy')}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}


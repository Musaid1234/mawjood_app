import React, { useState } from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Advertisement } from '../../../services/advertisement.service';
import { format } from 'date-fns';

interface AdvertisementCardProps {
  advertisement: Advertisement;
  onView: (ad: Advertisement) => void;
  onEdit: (adId: string) => void;
  onDelete: (adId: string) => void;
  onToggleActive: (adId: string, isActive: boolean) => void;
  isToggling?: boolean;
}

const adTypeLabels: Record<string, string> = {
  CATEGORY: 'Category Sidebar',
  BUSINESS_LISTING: 'Business Listing',
  BLOG_LISTING: 'Blog Listing',
  HOMEPAGE: 'Homepage',
  HERO_STRIP: 'Hero Strip',
  TOP: 'Top Banner',
  FOOTER: 'Footer Banner',
};

export default function AdvertisementCard({
  advertisement,
  onView,
  onEdit,
  onDelete,
  onToggleActive,
  isToggling = false,
}: AdvertisementCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  const getLocationText = () => {
    if (advertisement.city) return `🏙️ ${advertisement.city.name}`;
    if (advertisement.region) return `🗺️ ${advertisement.region.name}`;
    if (advertisement.country) return `🌍 ${advertisement.country.name}`;
    return 'Global';
  };

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-3">
      <View className="flex-row items-start gap-3">
        {/* Image */}
        <TouchableOpacity onPress={() => onView(advertisement)}>
          <Image
            source={{ uri: advertisement.image || advertisement.imageUrl || '' }}
            className="w-20 h-20 rounded-lg"
            resizeMode="cover"
          />
        </TouchableOpacity>

        <View className="flex-1">
          {/* Title and Menu */}
          <View className="flex-row items-start justify-between mb-2">
            <View className="flex-1">
              <Text className="font-semibold text-gray-900 text-base mb-1">
                {advertisement.title}
              </Text>
              <View className="flex-row items-center gap-2 flex-wrap">
                <View className="bg-blue-100 px-2 py-0.5 rounded-full">
                  <Text className="text-xs font-medium text-blue-800">
                    {advertisement.adType ? adTypeLabels[advertisement.adType] || advertisement.adType : 'Unknown'}
                  </Text>
                </View>
                <View className={`px-2 py-0.5 rounded-full ${advertisement.isActive ? 'bg-green-100' : 'bg-gray-100'}`}>
                  <View className="flex-row items-center gap-1">
                    <View className={`h-1.5 w-1.5 rounded-full ${advertisement.isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
                    <Text className={`text-xs font-medium ${advertisement.isActive ? 'text-green-800' : 'text-gray-600'}`}>
                      {advertisement.isActive ? 'Active' : 'Inactive'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setShowMenu(!showMenu)}
              className="p-2"
            >
              <Icon name="dots-vertical" size={20} color="#6b7280" />
            </TouchableOpacity>
          </View>

          {/* Details */}
          <View className="space-y-1 mb-2">
            <View className="flex-row items-center gap-1">
              <Icon name="map-marker-outline" size={14} color="#6b7280" />
              <Text className="text-xs text-gray-600">{getLocationText()}</Text>
            </View>
            {advertisement.category && (
              <View className="flex-row items-center gap-1">
                <Icon name="tag-outline" size={14} color="#6b7280" />
                <Text className="text-xs text-gray-600">{advertisement.category.name}</Text>
              </View>
            )}
            {advertisement.targetUrl && (
              <View className="flex-row items-center gap-1">
                <Icon name="link" size={14} color="#6b7280" />
                <Text className="text-xs text-blue-600" numberOfLines={1}>
                  {advertisement.targetUrl.length > 30 
                    ? `${advertisement.targetUrl.slice(0, 30)}...` 
                    : advertisement.targetUrl}
                </Text>
              </View>
            )}
            <View className="flex-row items-center gap-1">
              <Icon name="calendar-outline" size={12} color="#9ca3af" />
              <Text className="text-xs text-gray-500">
                {format(new Date(advertisement.createdAt), 'MMM dd, yyyy')}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Menu */}
      {showMenu && (
        <View className="mt-3 pt-3 border-t border-gray-200">
          <TouchableOpacity
            onPress={() => {
              onView(advertisement);
              setShowMenu(false);
            }}
            className="flex-row items-center gap-2 py-2"
          >
            <Icon name="eye-outline" size={18} color="#1c4233" />
            <Text className="text-sm text-gray-700">View Details</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              onEdit(advertisement.id);
              setShowMenu(false);
            }}
            className="flex-row items-center gap-2 py-2"
          >
            <Icon name="pencil-outline" size={18} color="#1c4233" />
            <Text className="text-sm text-gray-700">Edit Advertisement</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              onToggleActive(advertisement.id, !advertisement.isActive);
              setShowMenu(false);
            }}
            disabled={isToggling}
            className="flex-row items-center gap-2 py-2"
            style={{ opacity: isToggling ? 0.5 : 1 }}
          >
            <Icon 
              name={advertisement.isActive ? "eye-off-outline" : "eye-outline"} 
              size={18} 
              color="#f59e0b" 
            />
            <Text className="text-sm text-amber-600">
              {advertisement.isActive ? 'Deactivate' : 'Activate'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              onDelete(advertisement.id);
              setShowMenu(false);
            }}
            className="flex-row items-center gap-2 py-2"
          >
            <Icon name="delete-outline" size={18} color="#ef4444" />
            <Text className="text-sm text-red-600">Delete Advertisement</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}


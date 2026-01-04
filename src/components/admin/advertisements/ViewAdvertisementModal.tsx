import React from 'react';
import { View, Modal, ScrollView, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Advertisement } from '../../../services/advertisement.service';
import { format } from 'date-fns';

interface ViewAdvertisementModalProps {
  visible: boolean;
  advertisement: Advertisement | null;
  onClose: () => void;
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

export default function ViewAdvertisementModal({
  visible,
  advertisement,
  onClose,
}: ViewAdvertisementModalProps) {
  if (!advertisement) return null;

  const getLocationText = () => {
    if (advertisement.city) return `🏙️ ${advertisement.city.name}`;
    if (advertisement.region) return `🗺️ ${advertisement.region.name}`;
    if (advertisement.country) return `🌍 ${advertisement.country.name}`;
    return 'Global';
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[90%]">
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <Text className="text-xl font-bold text-gray-900">Advertisement Details</Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView className="p-4" showsVerticalScrollIndicator={false}>
            {/* Image Preview */}
            <View className="mb-4 rounded-lg overflow-hidden border border-gray-200 bg-gray-100">
              <Image
                source={{ uri: advertisement.image || advertisement.imageUrl || '' }}
                className="w-full"
                style={{
                  height: advertisement.adType === 'CATEGORY' || 
                          advertisement.adType === 'BUSINESS_LISTING' || 
                          advertisement.adType === 'BLOG_LISTING'
                    ? 350 
                    : 184,
                }}
                resizeMode="contain"
              />
            </View>

            {/* Details */}
            <View className="space-y-4">
              <View>
                <Text className="text-sm font-medium text-gray-500 mb-1">Title</Text>
                <Text className="text-base font-semibold text-gray-900">{advertisement.title}</Text>
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-500 mb-1">Advertisement Type</Text>
                <View className="bg-blue-100 px-3 py-1.5 rounded-full self-start">
                  <Text className="text-sm font-medium text-blue-800">
                    {advertisement.adType ? adTypeLabels[advertisement.adType] || advertisement.adType : 'Unknown'}
                  </Text>
                </View>
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-500 mb-1">Status</Text>
                <View className={`px-3 py-1.5 rounded-full self-start flex-row items-center gap-2 ${
                  advertisement.isActive ? 'bg-green-100' : 'bg-gray-100'
                }`}>
                  <Icon 
                    name={advertisement.isActive ? "eye" : "eye-off"} 
                    size={16} 
                    color={advertisement.isActive ? "#10b981" : "#6b7280"} 
                  />
                  <Text className={`text-sm font-medium ${advertisement.isActive ? 'text-green-800' : 'text-gray-600'}`}>
                    {advertisement.isActive ? 'Active' : 'Inactive'}
                  </Text>
                </View>
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-500 mb-1">Link Behavior</Text>
                <Text className="text-base text-gray-900">
                  {advertisement.openInNewTab !== false ? 'Opens in new tab' : 'Opens in same tab'}
                </Text>
              </View>

              {advertisement.targetUrl && (
                <View>
                  <Text className="text-sm font-medium text-gray-500 mb-1">Target URL</Text>
                  <Text className="text-base text-blue-600 break-words">{advertisement.targetUrl}</Text>
                </View>
              )}

              <View>
                <Text className="text-sm font-medium text-gray-500 mb-1 flex-row items-center gap-2">
                  <Icon name="map-marker-outline" size={16} color="#6b7280" />
                  Location
                </Text>
                <Text className="text-base text-gray-900">{getLocationText()}</Text>
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-500 mb-1 flex-row items-center gap-2">
                  <Icon name="tag-outline" size={16} color="#6b7280" />
                  Category
                </Text>
                <Text className="text-base text-gray-900">
                  {advertisement.category?.name || 'All Categories'}
                </Text>
              </View>

              {advertisement.startsAt && (
                <View>
                  <Text className="text-sm font-medium text-gray-500 mb-1 flex-row items-center gap-2">
                    <Icon name="calendar-outline" size={16} color="#6b7280" />
                    Starts At
                  </Text>
                  <Text className="text-base text-gray-900">
                    {format(new Date(advertisement.startsAt), 'MMM dd, yyyy HH:mm')}
                  </Text>
                </View>
              )}

              {advertisement.endsAt && (
                <View>
                  <Text className="text-sm font-medium text-gray-500 mb-1 flex-row items-center gap-2">
                    <Icon name="calendar-outline" size={16} color="#6b7280" />
                    Ends At
                  </Text>
                  <Text className="text-base text-gray-900">
                    {format(new Date(advertisement.endsAt), 'MMM dd, yyyy HH:mm')}
                  </Text>
                </View>
              )}

              <View>
                <Text className="text-sm font-medium text-gray-500 mb-1 flex-row items-center gap-2">
                  <Icon name="calendar-outline" size={16} color="#6b7280" />
                  Created At
                </Text>
                <Text className="text-base text-gray-900">
                  {format(new Date(advertisement.createdAt), 'MMM dd, yyyy HH:mm')}
                </Text>
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-500 mb-1 flex-row items-center gap-2">
                  <Icon name="calendar-outline" size={16} color="#6b7280" />
                  Updated At
                </Text>
                <Text className="text-base text-gray-900">
                  {format(new Date(advertisement.updatedAt), 'MMM dd, yyyy HH:mm')}
                </Text>
              </View>

              {advertisement.notes && (
                <View>
                  <Text className="text-sm font-medium text-gray-500 mb-1">Internal Notes</Text>
                  <Text className="text-base text-gray-900 whitespace-pre-wrap">{advertisement.notes}</Text>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}


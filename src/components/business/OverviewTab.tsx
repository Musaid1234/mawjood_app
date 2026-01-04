import React from 'react';
import { View, Linking, TouchableOpacity } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import RenderHTML from 'react-native-render-html';
import { Business } from '../../services/business.service';
import { useWindowDimensions } from 'react-native';

interface Props {
  business: Business;
}

const OverviewTab: React.FC<Props> = ({ business }) => {
  const keywords = Array.isArray(business.keywords) ? business.keywords : [];
  const { width } = useWindowDimensions();

  // Strip HTML tags for plain text fallback
  const stripHtml = (html: string) => {
    if (!html) return '';
    return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  };

  return (
    <View>
      {/* About Section */}
      <View className="bg-white rounded-2xl p-5 shadow-sm mb-4">
        <View className="flex-row items-center gap-2 mb-4">
          <View className="bg-primary-100 p-2 rounded-lg">
            <Icon name="information" size={20} color="#1c4233" />
          </View>
          <Text className="text-xl font-bold text-gray-900">About</Text>
        </View>
        {business.description ? (
          <RenderHTML
            contentWidth={width - 40}
            source={{ html: business.description }}
            baseStyle={{
              color: '#374151',
              fontSize: 16,
              lineHeight: 24,
            }}
            tagsStyles={{
              p: { marginBottom: 12 },
              h1: { fontSize: 24, fontWeight: 'bold', marginBottom: 12, color: '#111827' },
              h2: { fontSize: 20, fontWeight: 'bold', marginBottom: 10, color: '#111827' },
              h3: { fontSize: 18, fontWeight: 'bold', marginBottom: 8, color: '#111827' },
              strong: { fontWeight: 'bold', color: '#111827' },
              ul: { marginBottom: 12 },
              li: { marginBottom: 4 },
            }}
          />
        ) : (
          <Text className="text-gray-700 text-base leading-6">
            No description available.
          </Text>
        )}
      </View>

      {/* Contact Information */}
      <View className="bg-white rounded-2xl p-5 shadow-sm mb-4">
        <View className="flex-row items-center gap-2 mb-4">
          <View className="bg-blue-100 p-2 rounded-lg">
            <Icon name="card-account-details" size={20} color="#3b82f6" />
          </View>
          <Text className="text-xl font-bold text-gray-900">Contact</Text>
        </View>

        <View className="gap-4">
          {/* Email */}
          <TouchableOpacity
            onPress={() => Linking.openURL(`mailto:${business.email}`)}
            className="flex-row items-center gap-3 p-3 bg-blue-50 rounded-xl"
          >
            <View className="bg-blue-100 p-2.5 rounded-full">
              <Icon name="email" size={20} color="#3b82f6" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-gray-500 font-semibold mb-0.5">Email</Text>
              <Text className="text-gray-900 font-medium text-sm" numberOfLines={1}>
                {business.email}
              </Text>
            </View>
            <Icon name="chevron-right" size={20} color="#9ca3af" />
          </TouchableOpacity>

          {/* Phone */}
          {business.phone && (
            <TouchableOpacity
              onPress={() => Linking.openURL(`tel:${business.phone}`)}
              className="flex-row items-center gap-3 p-3 bg-green-50 rounded-xl"
            >
              <View className="bg-green-100 p-2.5 rounded-full">
                <Icon name="phone" size={20} color="#22c55e" />
              </View>
              <View className="flex-1">
                <Text className="text-xs text-gray-500 font-semibold mb-0.5">Phone</Text>
                <Text className="text-gray-900 font-medium text-sm" numberOfLines={1}>
                  {business.phone}
                </Text>
              </View>
              <Icon name="chevron-right" size={20} color="#9ca3af" />
            </TouchableOpacity>
          )}

          {/* WhatsApp */}
          {business.whatsapp && (
            <TouchableOpacity
              onPress={() => {
                const phoneNumber = business.whatsapp?.replace(/\D/g, '');
                Linking.openURL(`whatsapp://send?phone=${phoneNumber}`);
              }}
              className="flex-row items-center gap-3 p-3 bg-green-50 rounded-xl"
            >
              <View className="bg-green-100 p-2.5 rounded-full">
                <Icon name="whatsapp" size={20} color="#25D366" />
              </View>
              <View className="flex-1">
                <Text className="text-xs text-gray-500 font-semibold mb-0.5">WhatsApp</Text>
                <Text className="text-gray-900 font-medium text-sm" numberOfLines={1}>
                  {business.whatsapp}
                </Text>
              </View>
              <Icon name="chevron-right" size={20} color="#9ca3af" />
            </TouchableOpacity>
          )}

          {/* Website */}
          {business.website && (
            <TouchableOpacity
              onPress={() => Linking.openURL(business.website!)}
              className="flex-row items-center gap-3 p-3 bg-purple-50 rounded-xl"
            >
              <View className="bg-purple-100 p-2.5 rounded-full">
                <Icon name="web" size={20} color="#a855f7" />
              </View>
              <View className="flex-1">
                <Text className="text-xs text-gray-500 font-semibold mb-0.5">Website</Text>
                <Text className="text-gray-900 font-medium text-sm" numberOfLines={1}>
                  {business.website.replace(/^https?:\/\/(www\.)?/, '')}
                </Text>
              </View>
              <Icon name="open-in-new" size={18} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Location & Category Info */}
      <View className="bg-white rounded-2xl p-5 shadow-sm mb-4">
        <View className="flex-row items-center gap-2 mb-4">
          <View className="bg-red-100 p-2 rounded-lg">
            <Icon name="map-marker" size={20} color="#ef4444" />
          </View>
          <Text className="text-xl font-bold text-gray-900">Location</Text>
        </View>

        <View className="gap-3">
          {/* Address */}
          <View className="flex-row items-start gap-3">
            <View className="bg-red-50 p-2 rounded-lg mt-0.5">
              <Icon name="home-map-marker" size={18} color="#ef4444" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-gray-500 font-semibold mb-1">Address</Text>
              <Text className="text-gray-900 font-medium text-sm leading-5">
                {business.address}
              </Text>
            </View>
          </View>

          {/* City */}
          <View className="flex-row items-start gap-3">
            <View className="bg-purple-50 p-2 rounded-lg mt-0.5">
              <Icon name="city" size={18} color="#a855f7" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-gray-500 font-semibold mb-1">City</Text>
              <Text className="text-gray-900 font-medium text-sm">
                {business.city.name}, Saudi Arabia
              </Text>
            </View>
          </View>

          {/* Category */}
          <View className="flex-row items-start gap-3">
            <View className="bg-orange-50 p-2 rounded-lg mt-0.5">
              <Icon name="tag" size={18} color="#f97316" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-gray-500 font-semibold mb-1">Category</Text>
              <Text className="text-gray-900 font-medium text-sm">
                {business.category.name}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Verification Status */}
      {(business.isVerified || business.crVerified) && (
        <View className="bg-white rounded-2xl p-5 shadow-sm mb-4">
          <View className="flex-row items-center gap-2 mb-4">
            <View className="bg-green-100 p-2 rounded-lg">
              <Icon name="shield-check" size={20} color="#22c55e" />
            </View>
            <Text className="text-xl font-bold text-gray-900">Verification</Text>
          </View>

          <View className="gap-3">
            {business.isVerified && (
              <View className="flex-row items-center gap-3 bg-green-50 p-3 rounded-xl">
                <Icon name="check-decagram" size={24} color="#22c55e" />
                <View className="flex-1">
                  <Text className="text-sm font-bold text-green-800">Verified Business</Text>
                  <Text className="text-xs text-green-600 mt-0.5">
                    This business has been verified by Mawjood
                  </Text>
                </View>
              </View>
            )}

            {business.crVerified && business.crNumber && (
              <View className="flex-row items-center gap-3 bg-blue-50 p-3 rounded-xl">
                <Icon name="certificate" size={24} color="#3b82f6" />
                <View className="flex-1">
                  <Text className="text-sm font-bold text-blue-800">CR Verified</Text>
                  <Text className="text-xs text-blue-600 mt-0.5">
                    CR Number: {business.crNumber}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Keywords Section */}
      {keywords.length > 0 && (
        <View className="bg-white rounded-2xl p-5 shadow-sm">
          <View className="flex-row items-center gap-2 mb-4">
            <View className="bg-yellow-100 p-2 rounded-lg">
              <Icon name="tag-multiple" size={20} color="#f59e0b" />
            </View>
            <Text className="text-xl font-bold text-gray-900">Keywords</Text>
          </View>
          <View className="flex-row flex-wrap gap-2">
            {keywords.map((keyword, index) => (
              <View
                key={index}
                className="bg-gray-100 px-4 py-2.5 rounded-full border border-gray-200"
              >
                <Text className="text-gray-700 font-semibold text-sm">{keyword}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

export default OverviewTab;

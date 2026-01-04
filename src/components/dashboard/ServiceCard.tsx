import React from 'react';
import { View, TouchableOpacity, Image, Linking } from 'react-native';
import { Card } from 'react-native-paper';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Service } from '../../services/service.service';

interface ServiceCardProps {
  businessName: string;
  businessLogo: string;
  service: Service;
  onDelete: (serviceId: string) => void;
  onEdit: (service: Service) => void;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  businessName,
  businessLogo,
  service,
  onDelete,
  onEdit,
}) => {
  const serviceCurrency = service.currency || 'SAR';

  const handleYoutubePress = () => {
    if (service.youtubeUrl) {
      Linking.openURL(service.youtubeUrl);
    }
  };

  return (
    <Card className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm mb-4">
      <View className="p-4">
        {/* Service Image */}
        {service.image && (
          <View className="relative w-full h-48 rounded-lg overflow-hidden bg-gray-100 mb-4">
            <Image
              source={{ uri: service.image }}
              className="w-full h-full"
              resizeMode="cover"
            />
          </View>
        )}

        {/* Business Info */}
        <View className="flex-row items-center justify-between border-b border-gray-200 pb-3 mb-4">
          <View className="flex-row items-center gap-3 flex-1">
            <View className="relative w-12 h-12 rounded-full overflow-hidden border border-gray-200 bg-gray-50">
              {businessLogo ? (
                <Image
                  source={{ uri: businessLogo }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <View className="w-full h-full items-center justify-center bg-gray-100">
                  <Icon name="store-outline" size={20} color="#9ca3af" />
                </View>
              )}
            </View>
            <View className="flex-1">
              <Text className="text-xs text-gray-500">Business</Text>
              <Text className="text-base font-semibold text-gray-900" numberOfLines={1}>
                {businessName}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() => onEdit(service)}
              className="p-2 rounded-lg bg-blue-50"
            >
              <Icon name="pencil" size={16} color="#2563eb" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onDelete(service.id)}
              className="p-2 rounded-lg bg-red-50"
            >
              <Icon name="delete-outline" size={16} color="#ef4444" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Service Details */}
        <View className="mb-4">
          <Text className="text-lg font-bold text-gray-900 mb-2">
            {service.name}
          </Text>
          {service.description && (
            <Text className="text-sm text-gray-600 leading-5" numberOfLines={3}>
              {service.description}
            </Text>
          )}
        </View>

        {/* Price & YouTube */}
        <View className="flex-row items-center gap-3 flex-wrap">
          <View className="bg-emerald-50 px-3 py-2 rounded-xl">
            <Text className="font-semibold text-emerald-700">
              {serviceCurrency} {service.price}
            </Text>
          </View>
          {service.youtubeUrl && (
            <TouchableOpacity
              onPress={handleYoutubePress}
              className="flex-row items-center gap-2 bg-red-50 px-3 py-2 rounded-xl"
            >
              <Icon name="youtube" size={16} color="#dc2626" />
              <Text className="font-medium text-red-700">Watch Video</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Card>
  );
};


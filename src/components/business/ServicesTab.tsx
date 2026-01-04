import React, { useState } from 'react';
import { View, TouchableOpacity, Image, Linking } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Service } from '../../services/business.service';

interface Props {
  services: Service[];
}

interface ServiceCardProps {
  service: Service;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ service }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const description = service.description || '';
  const shouldShowToggle = description.length > 100;

  return (
    <View className="bg-white rounded-2xl p-4 border border-gray-200 mb-4">
      {/* Service Image */}
      {service.image && (
        <View className="w-full h-48 rounded-lg overflow-hidden bg-gray-100 mb-3">
          <Image
            source={{ uri: service.image }}
            className="w-full h-full"
            resizeMode="cover"
          />
        </View>
      )}

      <Text className="text-lg font-semibold text-gray-900 mb-2">
        {service.name}
      </Text>

      {description && (
        <View className="mb-3">
          <Text
            className={`text-gray-600 text-sm ${
              !isExpanded && shouldShowToggle ? '' : ''
            }`}
            numberOfLines={isExpanded ? undefined : 2}
          >
            {description}
          </Text>
          {shouldShowToggle && (
            <TouchableOpacity
              onPress={() => setIsExpanded(!isExpanded)}
              className="mt-1"
            >
              <Text className="text-primary text-sm font-medium">
                {isExpanded ? 'View less' : 'View more'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <View className="flex-row flex-wrap items-center gap-4">
        {service.price && (
          <View className="flex-row items-center gap-1.5">
            <Text className="text-green-600 font-semibold text-sm">
              {service.currency || 'SAR'} {service.price}
            </Text>
          </View>
        )}

        {service.duration && (
          <View className="flex-row items-center gap-1.5">
            <Icon name="clock-outline" size={16} color="#6b7280" />
            <Text className="text-gray-600 text-sm">
              {service.duration} min
            </Text>
          </View>
        )}

        {service.youtubeUrl && (
          <TouchableOpacity
            onPress={() => Linking.openURL(service.youtubeUrl!)}
            className="flex-row items-center gap-1.5"
          >
            <Icon name="youtube" size={18} color="#ef4444" />
            <Text className="text-red-600 text-sm font-medium">Watch Video</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const ServicesTab: React.FC<Props> = ({ services }) => {
  if (!services || services.length === 0) {
    return (
      <View className="bg-white rounded-2xl p-8 items-center shadow-sm">
        <Icon name="briefcase-off" size={64} color="#d1d5db" />
        <Text className="text-gray-500 mt-4 text-center">
          No services available at the moment.
        </Text>
      </View>
    );
  }

  return (
    <View>
      {services.map((service) => (
        <ServiceCard key={service.id} service={service} />
      ))}
    </View>
  );
};

export default ServicesTab;


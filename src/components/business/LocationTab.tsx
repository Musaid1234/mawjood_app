import React from 'react';
import { View, TouchableOpacity, Linking, Platform } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Business } from '../../services/business.service';

interface Props {
  business: Business;
}

const LocationTab: React.FC<Props> = ({ business }) => {
  const handleGetDirections = () => {
    const { latitude, longitude, address } = business;
    
    // If coordinates are available, use them
    if (latitude && longitude) {
      const scheme = Platform.select({
        ios: 'maps:0,0?q=',
        android: 'geo:0,0?q=',
      });
      const latLng = `${latitude},${longitude}`;
      const label = business.name;
      const url = Platform.select({
        ios: `${scheme}${label}@${latLng}`,
        android: `${scheme}${latLng}(${label})`,
      });
      
      Linking.openURL(url!);
    } else {
      // Fallback to address-based search
      const query = encodeURIComponent(address);
      const url = Platform.select({
        ios: `maps:0,0?q=${query}`,
        android: `geo:0,0?q=${query}`,
      });
      
      Linking.openURL(url!);
    }
  };

  const handleOpenInGoogleMaps = () => {
    const { latitude, longitude, address } = business;
    
    if (latitude && longitude) {
      const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
      Linking.openURL(url);
    } else {
      const query = encodeURIComponent(address);
      const url = `https://www.google.com/maps/search/?api=1&query=${query}`;
      Linking.openURL(url);
    }
  };

  return (
    <View>
      {/* Map Placeholder */}
      <View className="bg-white rounded-2xl overflow-hidden shadow-sm mb-4">
        {/* <View className="bg-gray-200 h-48 items-center justify-center">
          <Icon name="map" size={64} color="#9ca3af" />
          <Text className="text-gray-500 mt-2">Map View</Text>
          <Text className="text-gray-400 text-xs mt-1">
            Install react-native-maps to show map
          </Text>
        </View> */}

        {/* Action Buttons */}
        <View className="p-4 gap-3">
          <TouchableOpacity
            onPress={handleGetDirections}
            className="bg-primary py-3.5 rounded-xl flex-row items-center justify-center"
          >
            <Icon name="directions" size={22} color="#ffffff" />
            <Text className="text-white font-bold ml-2 text-base">
              Get Directions
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleOpenInGoogleMaps}
            className="border-2 border-primary py-3 rounded-xl flex-row items-center justify-center"
          >
            <Icon name="google-maps" size={20} color="#1c4233" />
            <Text className="text-primary font-bold ml-2">
              Open in Google Maps
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Address Details */}
      <View className="bg-white rounded-2xl p-5 shadow-sm">
        <View className="flex-row items-start gap-3">
          <View className="bg-red-50 p-3 rounded-full">
            <Icon name="map-marker" size={24} color="#ef4444" />
          </View>
          <View className="flex-1">
            <Text className="text-xs text-gray-500 uppercase font-semibold mb-1">
              Address
            </Text>
            <Text className="text-gray-900 font-medium text-base leading-6">
              {business.address}
            </Text>
            <Text className="text-gray-600 text-sm mt-1">
              {business.city.name}, Saudi Arabia
            </Text>
          </View>
        </View>

        {/* Coordinates (if available) */}
        {business.latitude && business.longitude && (
          <View className="mt-4 pt-4 border-t border-gray-100">
            <View className="flex-row items-center gap-2">
              <Icon name="crosshairs-gps" size={16} color="#6b7280" />
              <Text className="text-gray-500 text-xs">
                {business.latitude.toFixed(6)}, {business.longitude.toFixed(6)}
              </Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

export default LocationTab;


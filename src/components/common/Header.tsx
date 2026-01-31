import React from 'react';
import { View, TouchableOpacity, TextInput, StatusBar, Image, StyleSheet } from 'react-native';
import { Text } from '../common/Text';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '../../store/authStore';
import Toast from 'react-native-toast-message';
import { useQuery } from '@tanstack/react-query';
import { notificationService } from '../../services/notification.service';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  showSearch?: boolean;
  searchQuery?: string;
  onSearchChange?: (text: string) => void;
  onSearchSubmit?: () => void;
  searchPlaceholder?: string;
  showCitySelector?: boolean;
  selectedCity?: string;
  onCityPress?: () => void;
  showUserAvatar?: boolean;
  onUserAvatarPress?: () => void;
  showNotifications?: boolean;
  onNotificationPress?: () => void;
  showLogo?: boolean;
  logoUrl?: string;
  sticky?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  showSearch = false,
  searchQuery = '',
  onSearchChange,
  onSearchSubmit,
  searchPlaceholder = 'Search businesses, services...',
  showCitySelector = false,
  selectedCity,
  onCityPress,
  showUserAvatar = false,
  onUserAvatarPress,
  showNotifications = false,
  onNotificationPress,
  showLogo = true,
  logoUrl,
  sticky = false,
}) => {
  const { isAuthenticated } = useAuthStore();

  // Fetch unread count if authenticated
  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['unread-count'],
    queryFn: () => notificationService.getUnreadCount(),
    enabled: isAuthenticated && showNotifications,
    refetchInterval: 60000, // Refetch every minute
  });

  const hasUnreadNotifications = unreadCount > 0;

  const handleNotificationPress = () => {
    if (!isAuthenticated) {
      Toast.show({
        type: 'info',
        text1: 'Login Required',
        text2: 'Please login to view notifications.',
      });
      return;
    }
    onNotificationPress?.();
  };

  return (
    <View className="bg-white">
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <SafeAreaView edges={['top']}>  
        <View className="px-4 py-3">
          {/* Top Bar: Profile Icon, Logo, Notification Icon */}
          <View className="flex-row justify-between items-center mb-3">
            {/* Profile Icon */}
            {showUserAvatar && (
              <TouchableOpacity
                onPress={onUserAvatarPress}
                className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center"
              >
                <Icon name="account-circle" size={28} color="#666666" />
              </TouchableOpacity>
            )}

            {/* Logo */}
            {showLogo && (
              <View className="flex-1 items-center">
                <Image
                  source={logoUrl ? { uri: logoUrl } : require('../../assets/logo4.png')}
                  style={{ width: 140, height: 40 }}
                  resizeMode="contain"
                />
              </View>
            )}

            {/* Notification Icon */}
            {showNotifications && (
              <TouchableOpacity
                onPress={handleNotificationPress}
                className="w-10 h-10 items-center justify-center"
                style={styles.notificationButton}
              >
                <Icon 
                  name={hasUnreadNotifications ? "bell" : "bell-outline"} 
                  size={24} 
                  color={hasUnreadNotifications ? "#1c4233" : "#666666"} 
                />
                {hasUnreadNotifications && (
                  <View style={styles.notificationDot} />
                )}
              </TouchableOpacity>
            )}

            {/* Spacer if no notifications */}
            {!showNotifications && <View className="w-10" />}
          </View>

          {/* Title */}
          {title && (
            <Text className="text-2xl font-bold text-gray-800 mb-1">
              {title}
            </Text>
          )}

          {/* Subtitle */}
          {subtitle && (
            <Text className="text-sm text-gray-600 mb-3">
              {subtitle}
            </Text>
          )}

          {/* Search Bar - Updated styling */}
          {showSearch && (
            <View
              className="bg-white flex-row items-center px-3 border-2 border-gray-400"
              style={{
                borderRadius: 8, // md rounded instead of full
                minHeight: 44, // reduced vertical padding
              }}
            >
              <Icon name="magnify" size={20} color="#666666" />
              <TextInput
                placeholder={searchPlaceholder}
                placeholderTextColor="#999999"
                value={searchQuery}
                onChangeText={onSearchChange}
                onSubmitEditing={onSearchSubmit}
                className="flex-1 py-2 px-2 text-base text-gray-800"
                style={{ paddingVertical: 10 }} // reduced padding
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => onSearchChange?.('')}>
                  <Icon name="close-circle" size={18} color="#999999" />
                </TouchableOpacity>
              )}
            </View>
          )}

          {showCitySelector && (
            <TouchableOpacity
              onPress={onCityPress}
              className="flex-row items-center justify-between mt-3 bg-gray-50 border border-gray-300 rounded-lg px-4 py-3"
              activeOpacity={0.7}
            >
              <View className="flex-row items-center flex-1">
                <Icon name="map-marker" size={20} color="#1c4233" />
                <Text className="text-gray-800 text-base font-semibold ml-2">
                  {selectedCity || 'Select City'}
                </Text>
              </View>
              <Icon name="chevron-down" size={20} color="#1c4233" />
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  notificationButton: {
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ef4444',
    borderWidth: 1.5,
    borderColor: '#ffffff',
  },
});

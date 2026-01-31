import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Card } from 'react-native-paper';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-message';
import { Business } from '../../services/business.service';
import { useAuthStore } from '../../store/authStore';
import { favouriteService } from '../../services/favourite.service';

interface BusinessListCardProps {
  business: Business;
  onPress: (business: Business) => void;
  onFavouriteChange?: (businessId: string, isFavourite: boolean) => void;
  showCategory?: boolean;
}

export const BusinessListCard: React.FC<BusinessListCardProps> = ({
  business,
  onPress,
  onFavouriteChange,
  showCategory = false,
}) => {
  const { isAuthenticated } = useAuthStore();
  const [isFavourite, setIsFavourite] = useState<boolean>(business.isFavourite ?? false);
  const [favouriteLoading, setFavouriteLoading] = useState(false);

  useEffect(() => {
    setIsFavourite(business.isFavourite ?? false);
  }, [business.isFavourite]);

  const handleFavouritePress = async () => {
    if (!isAuthenticated) {
      Toast.show({
        type: 'info',
        text1: 'Login Required',
        text2: 'Please login to manage favourites.',
      });
      return;
    }

    if (favouriteLoading) {
      return;
    }

    setFavouriteLoading(true);
    try {
      if (isFavourite) {
        await favouriteService.remove(business.id);
        setIsFavourite(false);
        onFavouriteChange?.(business.id, false);
        Toast.show({
          type: 'success',
          text1: 'Removed from favourites',
        });
      } else {
        await favouriteService.add(business.id);
        setIsFavourite(true);
        onFavouriteChange?.(business.id, true);
        Toast.show({
          type: 'success',
          text1: 'Added to favourites',
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update favourite';

      if (!isFavourite && message.toLowerCase().includes('already')) {
        setIsFavourite(true);
        onFavouriteChange?.(business.id, true);
        Toast.show({
          type: 'info',
          text1: message,
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Action failed',
          text2: message,
        });
      }
    } finally {
      setFavouriteLoading(false);
    }
  };

  const ratingValue = business.averageRating > 0 ? business.averageRating.toFixed(1) : '5.0';
  const reviewText = `${business.totalReviews || 0} reviews`;
  const location = business.address || business.city?.name || 'Location not available';
  
  // Check if business is sponsored (has active promotion)
  const isSponsored = business.promotedUntil && new Date(business.promotedUntil) > new Date();

  return (
    <TouchableOpacity
      onPress={() => onPress(business)}
      activeOpacity={0.85}
      className="mb-4 mx-4"
    >
      <Card className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100">
        <View>
          <View className="relative h-40">
            <Image
              source={{
                uri: business.coverImage || business.logo || 'https://via.placeholder.com/300',
              }}
              className="w-full h-full"
              resizeMode="cover"
            />

            {/* Sponsored Badge */}
            {isSponsored && (
              <View className="absolute top-3 left-3 bg-orange-500 px-2.5 py-1 rounded-full flex-row items-center z-10">
                <Icon name="star" size={12} color="#ffffff" />
                <Text className="text-white text-xs font-semibold ml-1">Sponsored</Text>
              </View>
            )}

            {/* Verified Badge - Show below Sponsored if both exist */}
            {business.isVerified && (
              <View className={`absolute ${isSponsored ? 'top-12' : 'top-3'} left-3 bg-primary px-2.5 py-1 rounded-full flex-row items-center z-10`}>
                <Icon name="check-decagram" size={12} color="#ffffff" />
                <Text className="text-white text-xs font-semibold ml-1">Verified</Text>
              </View>
            )}

            <View className="absolute top-3 right-3 bg-white/90 rounded-full">
              <TouchableOpacity
                onPress={handleFavouritePress}
                activeOpacity={0.8}
                disabled={favouriteLoading}
                className="w-10 h-10 rounded-full items-center justify-center"
              >
                {favouriteLoading ? (
                  <ActivityIndicator size="small" color="#ef4444" />
                ) : (
                  <Icon
                    name={isFavourite ? 'heart' : 'heart-outline'}
                    size={22}
                    color={isFavourite ? '#ef4444' : '#4b5563'}
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>

          <View className="p-4">
            <Text className="text-lg font-semibold text-gray-900" numberOfLines={1}>
              {business.name}
            </Text>

            {showCategory && business.category && (
              <View className="flex-row items-center mt-1">
                <Icon name="tag-outline" size={14} color="#6b7280" />
                <Text className="text-xs text-gray-500 ml-1" numberOfLines={1}>
                  {business.category.name}
                </Text>
              </View>
            )}

            {/* {business.description && (
              <Text className="text-gray-600 text-xs mt-2" numberOfLines={2}>
                {business.description}
              </Text>
            )} */}

            <View className="flex-row items-center mt-3">
              <View className="flex-row items-center bg-emerald-500/90 px-2 py-0.5 rounded-full">
                <Icon name="star" size={12} color="#ffffff" />
                <Text className="text-white text-xs font-semibold ml-1">{ratingValue}</Text>
              </View>
              <Text className="text-xs text-gray-500 ml-2">{reviewText}</Text>
            </View>

            <View className="flex-row items-center mt-3">
              <Icon name="map-marker" size={14} color="#6b7280" />
              <Text className="text-xs text-gray-600 ml-1 flex-1" numberOfLines={1}>
                {location}
              </Text>
            </View>

            {/* <View className="flex-row items-center gap-4 mt-3">
              {business.phone && <Icon name="phone" size={16} color="#1c4233" />}
              {business.whatsapp && <Icon name="whatsapp" size={16} color="#25D366" />}
              {business.website && <Icon name="web" size={16} color="#1c4233" />}
            </View> */}
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
};


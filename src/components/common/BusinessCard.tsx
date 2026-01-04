import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-message';
import { Business } from '../../services/business.service';
import { useAuthStore } from '../../store/authStore';
import { favouriteService } from '../../services/favourite.service';

interface BusinessCardProps {
  business: Business;
  onPress: (business: Business) => void;
  onFavouriteChange?: (businessId: string, isFavourite: boolean) => void;
}

export const BusinessCard: React.FC<BusinessCardProps> = ({ business, onPress, onFavouriteChange }) => {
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

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(business)}
      activeOpacity={0.8}
    >
      {/* Image */}
      <View style={styles.imageContainer}>
        <Image
          source={{
            uri: business.coverImage || business.logo || 'https://via.placeholder.com/300',
          }}
          style={styles.image}
          resizeMode="cover"
        />
        
        {/* Favorite Button */}
        <View style={styles.favoriteButton}>
          <TouchableOpacity
            onPress={handleFavouritePress}
            style={styles.favoriteTouchable}
            activeOpacity={0.8}
            disabled={favouriteLoading}
          >
            {favouriteLoading ? (
              <ActivityIndicator size="small" color="#ef4444" />
            ) : (
              <Icon
                name={isFavourite ? 'heart' : 'heart-outline'}
                size={20}
                color={isFavourite ? '#ef4444' : '#666666'}
              />
            )}
          </TouchableOpacity>
        </View>

        {/* Verified Badge */}
        {business.isVerified && (
          <View style={styles.verifiedBadge}>
            <Icon name="check-decagram" size={20} color="#4caf50" />
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text variant="titleMedium" style={styles.name} numberOfLines={1}>
          {business.name}
        </Text>
        
        <Text variant="bodySmall" style={styles.description} numberOfLines={2}>
          {business.description}
        </Text>

        {/* Category & Location */}
        <View style={styles.infoRow}>
          <Icon name="tag-outline" size={14} color="#666666" />
          <Text variant="bodySmall" style={styles.infoText}>
            {business.category.name}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Icon name="map-marker-outline" size={14} color="#666666" />
          <Text variant="bodySmall" style={styles.infoText}>
            {business.city.name}
          </Text>
        </View>

        {/* Rating */}
        <View style={styles.ratingContainer}>
          <View style={styles.ratingBadge}>
            <Icon name="star" size={14} color="#ffffff" />
            <Text style={styles.ratingText}>
              {business.averageRating > 0 ? business.averageRating.toFixed(1) : '5.0'}
            </Text>
          </View>
          <Text variant="bodySmall" style={styles.reviewsText}>
            {business.totalReviews} Reviews
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginHorizontal: 8,
    marginVertical: 8,
    width: 260,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  imageContainer: {
    position: 'relative',
    height: 160,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  favoriteButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    elevation: 2,
  },
  favoriteTouchable: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 2,
  },
  content: {
    padding: 12,
  },
  name: {
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  description: {
    color: '#666666',
    marginBottom: 8,
    lineHeight: 18,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  infoText: {
    color: '#666666',
    marginLeft: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4caf50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  ratingText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 2,
  },
  reviewsText: {
    color: '#666666',
    marginLeft: 8,
  },
});

import React from 'react';
import { View, TouchableOpacity, Image, Alert } from 'react-native';
import { Card } from 'react-native-paper';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Business } from '../../services/business.service';

interface MyListingCardProps {
  business: Business;
  onEdit: (businessId: string) => void;
  onDelete: (businessId: string) => void;
}

export const MyListingCard: React.FC<MyListingCardProps> = ({
  business,
  onEdit,
  onDelete,
}) => {
  const isExpired = business.status === 'EXPIRED' || business.status === 'INACTIVE';

  const getStatusBadge = () => {
    switch (business.status) {
      case 'PENDING':
        return { bg: '#eab308', text: 'Pending' };
      case 'APPROVED':
        return business.isVerified 
          ? { bg: '#16a34a', text: 'Approved' }
          : { bg: '#16a34a', text: 'Approved' };
      case 'REJECTED':
        return { bg: '#ef4444', text: 'Rejected' };
      case 'SUSPENDED':
        return { bg: '#f97316', text: 'Suspended' };
      default:
        if (isExpired) {
          return { bg: '#6b7280', text: 'Expired' };
        }
        return null;
    }
  };

  const statusBadge = getStatusBadge();
  const ratingValue = business.averageRating > 0 ? business.averageRating.toFixed(1) : '0.0';
  const reviewCount = business.totalReviews || 0;
  const reviewText = reviewCount === 1 ? 'Review' : 'Reviews';

  const handleDelete = () => {
    Alert.alert(
      'Delete Listing',
      'Are you sure you want to delete this listing? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(business.id),
        },
      ]
    );
  };

  // Render stars for rating
  const renderStars = () => {
    const stars = [];
    const fullStars = Math.floor(business.averageRating || 0);
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Icon
          key={i}
          name="star"
          size={14}
          color={i < fullStars ? '#fbbf24' : '#d1d5db'}
          style={{ marginRight: 2 }}
        />
      );
    }
    return stars;
  };

  return (
    <Card className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 mb-4 mx-4">
      {/* Image Section - Full Width */}
      <View className="relative h-48 bg-gray-100">
        {business.coverImage || business.logo ? (
          <Image
            source={{
              uri: business.coverImage || business.logo || 'https://via.placeholder.com/300',
            }}
            className="w-full h-full"
            resizeMode="cover"
          />
        ) : (
          <View className="w-full h-full items-center justify-center">
            <Icon name="store-outline" size={48} color="#9ca3af" />
          </View>
        )}
        
        {/* Status Badge - Top Right */}
        {statusBadge && (
          <View 
            className="absolute top-3 right-3 px-2.5 py-1 rounded-full"
            style={{ backgroundColor: statusBadge.bg }}
          >
            <Text className="text-white text-xs font-semibold">
              {statusBadge.text}
            </Text>
          </View>
        )}

        {/* Rating Badge - Bottom Left (overlaid on image) */}
        <View className="absolute bottom-3 left-3 bg-white/95 px-3 py-1.5 rounded-lg flex-row items-center">
          <View className="flex-row items-center mr-2">
            {renderStars()}
          </View>
          <Text className="text-sm font-semibold text-gray-900">
            {reviewCount} {reviewText}
          </Text>
        </View>
      </View>

      {/* Content Section */}
      <View className="p-4">
        {/* Business Name */}
        <Text className="text-lg font-bold text-gray-900 mb-2" numberOfLines={1}>
          {business.name}
        </Text>

        {/* Address */}
        <View className="flex-row items-center mb-2">
          <Icon name="map-marker" size={14} color="#6b7280" />
          <Text className="text-sm text-gray-600 ml-1 flex-1" numberOfLines={1}>
            {business.address || business.city?.name || 'Location not available'}
          </Text>
        </View>

        {/* Views and Category Row */}
        <View className="flex-row items-center justify-between mb-3">
          {/* Views */}
          <View className="flex-row items-center">
            <Icon name="eye-outline" size={14} color="#6b7280" />
            <Text className="text-xs text-gray-500 ml-1">
              Views tracked
            </Text>
          </View>

          {/* Category Badge */}
          <View className="bg-gray-100 px-2.5 py-1 rounded-full">
            <Text className="text-xs text-gray-700">
              {business.category?.name || 'Uncategorized'}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="flex-row gap-2 mt-2">
          <TouchableOpacity
            onPress={() => onEdit(business.id)}
            className="flex-1 flex-row items-center justify-center bg-green-50 px-4 py-2.5 rounded-lg"
          >
            <Icon name="pencil" size={16} color="#16a34a" />
            <Text className="text-green-600 font-semibold text-sm ml-1.5">
              Edit
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={handleDelete}
            className="flex-1 flex-row items-center justify-center bg-red-50 px-4 py-2.5 rounded-lg"
          >
            <Icon name="delete-outline" size={16} color="#ef4444" />
            <Text className="text-red-600 font-semibold text-sm ml-1.5">
              Delete
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );
};


import React from 'react';
import { View, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Text, Card } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Review } from '../../services/review.service';

interface ReviewCardProps {
  review: Review;
  isDeleting: boolean;
  onDelete: (reviewId: string) => void;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({
  review,
  isDeleting,
  onDelete,
}) => {
  const business = review.business;

  // Format date - simple utility function
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 604800)} weeks ago`;
    if (diffInSeconds < 31536000) return `${Math.floor(diffInSeconds / 2592000)} months ago`;
    return `${Math.floor(diffInSeconds / 31536000)} years ago`;
  };

  // Render stars for rating
  const renderStars = () => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Icon
          key={i}
          name="star"
          size={14}
          color={i < review.rating ? '#fbbf24' : '#d1d5db'}
          style={{ marginRight: 2 }}
        />
      );
    }
    return stars;
  };

  const getDeleteButtonContent = () => {
    if (review.deleteRequestStatus === 'PENDING') {
      return (
        <View className="flex-row items-center justify-center gap-1.5 px-3 py-3 bg-orange-50 rounded-lg">
          <Icon name="alert-circle" size={14} color="#ea580c" />
          <Text className="text-xs font-semibold text-orange-600">
            Delete Request Pending
          </Text>
        </View>
      );
    }

    if (review.deleteRequestStatus === 'REJECTED') {
      return (
        <TouchableOpacity
          onPress={() => onDelete(review.id)}
          disabled={isDeleting}
          className="flex-row items-center justify-center gap-1.5 px-3 py-3 bg-red-50 rounded-lg"
        >
          {isDeleting ? (
            <ActivityIndicator size="small" color="#ef4444" />
          ) : (
            <Icon name="delete-outline" size={14} color="#ef4444" />
          )}
          <Text className="text-xs font-semibold text-red-600">
            Request Delete Again
          </Text>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        onPress={() => onDelete(review.id)}
        disabled={isDeleting}
        className="flex-row items-center justify-center gap-1.5 px-3 py-3 bg-red-50 rounded-lg"
      >
        {isDeleting ? (
          <ActivityIndicator size="small" color="#ef4444" />
        ) : (
          <Icon name="delete-outline" size={14} color="#ef4444" />
        )}
        <Text className="text-xs font-semibold text-red-600">
          Request Delete
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <Card 
      className={`bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm mb-4 ${
        isDeleting ? 'opacity-50' : ''
      }`}
    >
      {/* Business Logo */}
      {business && (
        <View className="relative w-full h-32 bg-gray-100">
          {business.logo ? (
            <Image
              source={{ uri: business.logo }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <View className="w-full h-full items-center justify-center">
              <Icon name="message-text-outline" size={48} color="#9ca3af" />
            </View>
          )}
        </View>
      )}

      {/* Review Content */}
      <View className="p-4">
        {/* Business Name */}
        {business && (
          <Text className="text-base font-semibold text-gray-900 mb-2" numberOfLines={1}>
            {business.name}
          </Text>
        )}

        {/* Rating */}
        <View className="flex-row items-center gap-2 mb-2">
          <View className="flex-row items-center">
            {renderStars()}
          </View>
          <Text className="text-xs text-gray-500">
            {formatDate(review.createdAt)}
          </Text>
        </View>

        {/* Comment */}
        {review.comment && (
          <Text className="text-gray-700 leading-5 text-sm mb-3" numberOfLines={3}>
            {review.comment}
          </Text>
        )}

        {/* Actions */}
        <View className="pt-3 border-t border-gray-100">
          {getDeleteButtonContent()}
        </View>
      </View>
    </Card>
  );
};


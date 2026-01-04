import React, { useState } from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { format } from 'date-fns';
import { Review } from '../../../services/admin.service';

interface ReviewCardProps {
  review: Review;
  onApprove: (reviewId: string) => void;
  onReject: (reviewId: string) => void;
  currentTab: string;
}

const getDeleteRequestStatusColor = (status: string | null | undefined) => {
  if (!status) return '#6b7280';
  switch (status) {
    case 'PENDING':
      return '#f59e0b';
    case 'APPROVED':
      return '#10b981';
    case 'REJECTED':
      return '#ef4444';
    default:
      return '#6b7280';
  }
};

const renderStars = (rating: number) => {
  return Array.from({ length: 5 }).map((_, index) => (
    <Icon
      key={index}
      name={index < rating ? 'star' : 'star-outline'}
      size={14}
      color={index < rating ? '#fbbf24' : '#d1d5db'}
    />
  ));
};

export default function ReviewCard({
  review,
  onApprove,
  onReject,
  currentTab,
}: ReviewCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-3">
      <View className="flex-row items-start gap-3">
        {/* User Avatar */}
        {review.user.avatar ? (
          <Image
            source={{ uri: review.user.avatar }}
            className="w-12 h-12 rounded-full"
            resizeMode="cover"
          />
        ) : (
          <View className="w-12 h-12 rounded-full bg-gray-200 items-center justify-center">
            <Icon name="account" size={24} color="#9ca3af" />
          </View>
        )}

        <View className="flex-1">
          {/* User Name and Email */}
          <View className="flex-row items-center justify-between mb-1">
            <View className="flex-1">
              <Text className="font-semibold text-gray-900 text-base">
                {review.user.firstName} {review.user.lastName}
              </Text>
              <Text className="text-xs text-gray-500">{review.user.email}</Text>
            </View>
            <TouchableOpacity
              onPress={() => setShowMenu(!showMenu)}
              className="p-2"
            >
              <Icon name="dots-vertical" size={20} color="#6b7280" />
            </TouchableOpacity>
          </View>

          {/* Business */}
          <View className="flex-row items-center gap-2 mb-2">
            {review.business.logo ? (
              <Image
                source={{ uri: review.business.logo }}
                className="w-6 h-6 rounded"
                resizeMode="cover"
              />
            ) : (
              <Icon name="store" size={16} color="#6b7280" />
            )}
            <Text className="text-sm font-medium text-gray-700">
              {review.business.name}
            </Text>
          </View>

          {/* Rating */}
          <View className="flex-row items-center gap-1 mb-2">
            {renderStars(review.rating)}
            <Text className="text-sm font-medium text-gray-700 ml-1">
              {review.rating}
            </Text>
          </View>

          {/* Comment */}
          {review.comment && (
            <Text className="text-sm text-gray-600 mb-2" numberOfLines={3}>
              {review.comment}
            </Text>
          )}

          {/* Delete Request Status */}
          {review.deleteRequestStatus && (
            <View className="flex-row items-center gap-1 mb-2">
              <View
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: getDeleteRequestStatusColor(review.deleteRequestStatus) }}
              />
              <Text className="text-xs font-medium text-gray-700 capitalize">
                Delete Request: {review.deleteRequestStatus.toLowerCase()}
              </Text>
            </View>
          )}

          {/* Date */}
          <View className="flex-row items-center gap-1">
            <Icon name="calendar-outline" size={12} color="#9ca3af" />
            <Text className="text-xs text-gray-500">
              {format(new Date(review.createdAt), 'MMM dd, yyyy')}
            </Text>
          </View>
        </View>
      </View>

      {showMenu && (
        <View className="mt-3 pt-3 border-t border-gray-200">
          {review.deleteRequestStatus === 'PENDING' && (
            <>
              <TouchableOpacity
                onPress={() => {
                  onApprove(review.id);
                  setShowMenu(false);
                }}
                className="flex-row items-center gap-2 py-2"
              >
                <Icon name="check-circle-outline" size={18} color="#10b981" />
                <Text className="text-sm text-gray-700">Approve Delete</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  onReject(review.id);
                  setShowMenu(false);
                }}
                className="flex-row items-center gap-2 py-2"
              >
                <Icon name="close-circle-outline" size={18} color="#ef4444" />
                <Text className="text-sm text-gray-700">Reject Delete</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
    </View>
  );
}


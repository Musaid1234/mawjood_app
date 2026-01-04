import React from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { format } from 'date-fns';

export interface RecentReview {
  id: string;
  rating: number;
  comment: string | null;
  businessName: string;
  userName: string;
  userAvatar: string | null;
  createdAt: string;
}

interface RecentActivitiesProps {
  reviews: RecentReview[];
  onReviewPress?: (reviewId: string) => void;
}

export const RecentActivities: React.FC<RecentActivitiesProps> = ({
  reviews,
  onReviewPress,
}) => {
  if (reviews.length === 0) {
    return (
      <View className="bg-white rounded-xl p-6 items-center">
        <Icon name="star-outline" size={48} color="#d1d5db" />
        <Text className="text-gray-500 mt-3 text-center">
          No recent reviews yet
        </Text>
      </View>
    );
  }

  return (
    <View className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <View className="p-4 border-b border-gray-100">
        <Text className="text-sm font-semibold text-gray-800">
          Recent Activities
        </Text>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ maxHeight: 350 }}
      >
        {reviews.map((review, index) => (
          <TouchableOpacity
            key={review.id}
            onPress={() => onReviewPress?.(review.id)}
            className={`p-4 ${index < reviews.length - 1 ? 'border-b border-gray-50' : ''}`}
            activeOpacity={0.7}
          >
            <View className="flex-row items-start gap-3">
              <View className="bg-yellow-100 p-2 rounded-full shrink-0 mt-1">
                <Icon name="star" size={14} color="#d97706" />
              </View>
              <View className="flex-1">
                <View className="flex-row flex-wrap items-center">
                  <Text className="text-sm text-gray-800 leading-relaxed">
                    <Text className="font-semibold">{review.userName}</Text>
                    {' left a review '}
                  </Text>
                  <View className="bg-green-100 px-1.5 py-0.5 rounded" style={{ marginHorizontal: 4 }}>
                    <Text className="text-[10px] font-bold text-green-700">
                      {review.rating.toFixed(1)}
                    </Text>
                  </View>
                  <Text className="text-sm text-gray-800 leading-relaxed">
                    {' on '}
                    <Text className="font-semibold text-gray-900">{review.businessName}</Text>
                  </Text>
                </View>
                {review.comment && (
                  <Text className="text-xs text-gray-500 mt-1 italic">
                    "{review.comment}"
                  </Text>
                )}
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};


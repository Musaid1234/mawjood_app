import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Image, Alert, TextInput, ActivityIndicator } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-message';
import { useQueryClient } from '@tanstack/react-query';
import { Review } from '../../services/business.service';
import { useAuthStore } from '../../store/authStore';
import { reviewService } from '../../services/review.service';

interface Props {
  businessId: string;
  reviews: Review[];
  averageRating: number;
  totalReviews: number;
}

const ReviewsTab: React.FC<Props> = ({ businessId, reviews, averageRating, totalReviews }) => {
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  const [reviewList, setReviewList] = useState<Review[]>(reviews);
  const [localAverageRating, setLocalAverageRating] = useState(averageRating);
  const [localTotalReviews, setLocalTotalReviews] = useState(totalReviews);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setReviewList(reviews);
    setLocalAverageRating(averageRating);
    setLocalTotalReviews(totalReviews);
  }, [reviews, averageRating, totalReviews]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const renderStars = (value: number) => {
    return (
      <View className="flex-row gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Icon
            key={star}
            name={star <= value ? 'star' : 'star-outline'}
            size={16}
            color={star <= value ? '#fbbf24' : '#d1d5db'}
          />
        ))}
      </View>
    );
  };

  const requireAuth = () => {
    if (!isAuthenticated) {
      Toast.show({
        type: 'info',
        text1: 'Login Required',
        text2: 'Please login to write a review.',
      });
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setShowForm(false);
    setRating(0);
    setComment('');
  };

  const handleSubmitReview = async () => {
    if (!requireAuth()) {
      return;
    }

    if (rating === 0) {
      Toast.show({
        type: 'info',
        text1: 'Select a rating',
        text2: 'Please choose a star rating for your review.',
      });
      return;
    }

    if (!comment.trim()) {
      Toast.show({
        type: 'info',
        text1: 'Add a comment',
        text2: 'Please share a few words about your experience.',
      });
      return;
    }

    try {
      setSubmitting(true);
      const newReview = await reviewService.createReview({
        rating,
        comment: comment.trim(),
        businessId,
      });

      setReviewList((prev) => [newReview, ...prev]);
      const updatedTotal = localTotalReviews + 1;
      const updatedAverage = ((localAverageRating * localTotalReviews) + rating) / updatedTotal;
      setLocalTotalReviews(updatedTotal);
      setLocalAverageRating(updatedAverage);

      Toast.show({
        type: 'success',
        text1: 'Thank you for your review!',
      });

      resetForm();
      queryClient.invalidateQueries({ queryKey: ['businessDetails'], exact: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to submit review';
      Toast.show({
        type: 'error',
        text1: 'Review submission failed',
        text2: message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View>
      {/* Rating Summary */}
      {localTotalReviews > 0 && (
        <View className="bg-white rounded-2xl p-5 shadow-sm mb-4">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-4xl font-bold text-gray-900">
                {localAverageRating.toFixed(1)}
              </Text>
              <View className="flex-row items-center gap-1 mt-1">
                {renderStars(Math.round(localAverageRating))}
              </View>
              <Text className="text-gray-600 text-sm mt-1">
                Based on {localTotalReviews} {localTotalReviews === 1 ? 'review' : 'reviews'}
              </Text>
            </View>

            {/* Write Review Button */}
            <TouchableOpacity
              onPress={() => {
                if (!requireAuth()) {
                  return;
                }
                setShowForm(true);
              }}
              className="bg-primary px-5 py-3 rounded-xl"
            >
              <Icon name="pencil" size={20} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Review Form */}
      {showForm && (
        <View className="bg-white rounded-2xl p-5 shadow-sm mb-4">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Write Your Review</Text>

          <View className="flex-row items-center justify-center gap-2 mb-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => setRating(star)}
                activeOpacity={0.7}
              >
                <Icon
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={28}
                  color={star <= rating ? '#fbbf24' : '#d1d5db'}
                />
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            value={comment}
            onChangeText={setComment}
            placeholder="Share your experience with this business..."
            multiline
            numberOfLines={4}
            className="bg-gray-100 rounded-2xl px-4 py-3 text-gray-800 h-32"
            textAlignVertical="top"
          />

          <View className="flex-row gap-3 mt-5">
            <TouchableOpacity
              onPress={handleSubmitReview}
              disabled={submitting}
              className={`flex-1 bg-primary px-4 py-3 rounded-xl items-center ${submitting ? 'opacity-60' : ''}`}
            >
              {submitting ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text className="text-white font-semibold">Submit Review</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={resetForm}
              disabled={submitting}
              className="flex-1 border border-gray-300 px-4 py-3 rounded-xl items-center"
            >
              <Text className="text-gray-700 font-semibold">Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Reviews List */}
      {reviewList.length === 0 ? (
        <View className="bg-white rounded-2xl p-8 items-center shadow-sm">
          <Icon name="comment-off" size={64} color="#d1d5db" />
          <Text className="text-gray-500 mt-4 text-center font-medium">
            No reviews yet
          </Text>
          <Text className="text-gray-400 text-sm mt-2 text-center">
            Be the first to review this business
          </Text>
          <TouchableOpacity
            onPress={() => {
              if (!requireAuth()) {
                return;
              }
              setShowForm(true);
            }}
            className="bg-primary px-6 py-3 rounded-xl mt-4"
          >
            <Text className="text-white font-semibold">Write First Review</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View>
          {reviewList.map((review) => (
            <View
              key={review.id}
              className="bg-white rounded-2xl p-5 shadow-sm mb-4"
            >
              {/* User Info */}
              <View className="flex-row items-start gap-3 mb-3">
                {/* Avatar */}
                <View className="w-12 h-12 rounded-full bg-primary-100 items-center justify-center overflow-hidden">
                  {review.user.avatar ? (
                    <Image
                      source={{ uri: review.user.avatar }}
                      className="w-full h-full"
                      resizeMode="cover"
                    />
                  ) : (
                    <Text className="text-primary text-lg font-bold">
                      {review.user.firstName.charAt(0).toUpperCase()}
                    </Text>
                  )}
                </View>

                {/* User Details */}
                <View className="flex-1">
                  <Text className="font-bold text-gray-900 text-base">
                    {review.user.firstName} {review.user.lastName}
                  </Text>
                  <Text className="text-gray-500 text-xs mt-0.5">
                    {formatDate(review.createdAt)}
                  </Text>
                </View>
              </View>

              {/* Rating */}
              <View className="mb-2">
                {renderStars(review.rating)}
              </View>

              {/* Comment */}
              {review.comment && (
                <Text className="text-gray-700 leading-5">
                  {review.comment}
                </Text>
              )}
            </View>
          ))}

          {/* Load More Button (if needed) */}
          {reviewList.length >= 5 && (
            <TouchableOpacity
              onPress={() => {
                Alert.alert('Coming Soon', 'Load more reviews feature coming soon!');
              }}
              className="border-2 border-gray-300 py-3 rounded-xl items-center mt-2"
            >
              <Text className="text-gray-700 font-semibold">Load More Reviews</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

export default ReviewsTab;


import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Linking, Image, ActivityIndicator } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-message';
import { Business } from '../../services/business.service';
import { useAuthStore } from '../../store/authStore';
import { favouriteService } from '../../services/favourite.service';

interface Props {
  business: Business;
  onShare: () => void;
  onWriteReview?: () => void;
  onSendEnquiry?: () => void;
}

const BusinessInfoSection: React.FC<Props> = ({
  business,
  onShare,
  onWriteReview,
  onSendEnquiry
}) => {
  const { isAuthenticated } = useAuthStore();
  const [isFavourite, setIsFavourite] = useState<boolean>(business.isFavourite ?? false);
  const [favouriteLoading, setFavouriteLoading] = useState(false);

  useEffect(() => {
    setIsFavourite(business.isFavourite ?? false);
  }, [business.isFavourite]);

  const handleCall = () => {
    if (business.phone) {
      Linking.openURL(`tel:${business.phone}`);
    }
  };

  const handleWhatsApp = () => {
    if (business.whatsapp) {
      const phoneNumber = business.whatsapp.replace(/\D/g, '');
      Linking.openURL(`whatsapp://send?phone=${phoneNumber}`);
    }
  };

  const handleWebsite = () => {
    if (business.website) {
      Linking.openURL(business.website);
    }
  };

  const handleSave = async () => {
    if (!isAuthenticated) {
      Toast.show({
        type: 'info',
        text1: 'Login Required',
        text2: 'Please login to add favorites.'
      });
      return;
    }

    if (favouriteLoading) return;

    setFavouriteLoading(true);
    try {
      if (isFavourite) {
        await favouriteService.remove(business.id);
        setIsFavourite(false);
      } else {
        await favouriteService.add(business.id);
        setIsFavourite(true);
      }
    } finally {
      setFavouriteLoading(false);
    }
  };

  const handleWriteReview = () => {
    if (!isAuthenticated) {
      Toast.show({
        type: 'info',
        text1: 'Login Required',
        text2: 'Please login to write a review.'
      });
      return;
    }
    onWriteReview?.();
  };

  const handleEnquiry = () => {
    if (!isAuthenticated) {
      Toast.show({
        type: 'info',
        text1: 'Login Required',
        text2: 'Please login to send an enquiry.'
      });
      return;
    }
    onSendEnquiry?.();
  };

  return (
    <View className="bg-white px-4 py-5 border-b border-gray-200">
      {/* Business Header */}
      <View className="mb-4">
        <View className="flex-row items-center gap-2 mb-2">
          <Text className="text-2xl font-bold text-gray-900 flex-1">
            {business.name}
          </Text>
          {business.isVerified && (
            <Icon name="check-decagram" size={22} color="#22c55e" />
          )}
        </View>

        <View className="flex-row items-center gap-3 mb-2">
          {business.averageRating > 0 && (
            <View className="flex-row items-center bg-green-600 px-2 py-1 rounded-lg">
              <Text className="text-white font-semibold text-sm mr-1">
                {business.averageRating.toFixed(1)}
              </Text>
              <Icon name="star" size={14} color="#ffffff" />
            </View>
          )}
          <Text className="text-gray-500 text-sm">
            {business.totalReviews} Reviews
          </Text>
        </View>

        <View className="flex-row items-center gap-2 mb-2">
          {business.category.icon ? (
            <Image
              source={{ uri: business.category.icon }}
              className="w-5 h-5"
              resizeMode="contain"
            />
          ) : (
            <Icon name="tag-outline" size={16} color="#6b7280" />
          )}
          <Text className="text-gray-700 font-medium">
            {business.category.name}
          </Text>
        </View>

        <View className="flex-row items-start gap-2">
          <Icon name="map-marker-outline" size={18} color="#6b7280" />
          <Text className="text-gray-600 flex-1 text-sm">
            {business.address}
          </Text>
        </View>
      </View>

      {/* Primary Buttons */}
      <View className="flex-row gap-3 mt-4">
        {business.phone && (
          <TouchableOpacity
            onPress={handleCall}
            className="flex-1 bg-green-600 h-14 rounded-lg flex-row items-center justify-center"
          >
            <Icon name="phone" size={20} color="#ffffff" />
            <Text className="text-white font-semibold ml-2 text-base">
              Call
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={handleEnquiry}
          className="flex-1 bg-slate-800 h-14 rounded-lg flex-row items-center justify-center"
        >
          <Icon name="message-processing-outline" size={20} color="#ffffff" />
          <Text className="text-white font-semibold ml-2 text-base">
            Enquiry
          </Text>
        </TouchableOpacity>
      </View>

      {/* Secondary Buttons */}
      <View className="flex-row justify-between mt-5">
        {business.whatsapp && (
          <ActionButton icon="whatsapp" label="WhatsApp" onPress={handleWhatsApp} />
        )}

        {business.website && (
          <ActionButton icon="web" label="Website" onPress={handleWebsite} />
        )}

        <ActionButton
          icon={isFavourite ? 'bookmark' : 'bookmark-outline'}
          label="Save"
          active={isFavourite}
          loading={favouriteLoading}
          onPress={handleSave}
        />

        <ActionButton icon="star-outline" label="Review" onPress={handleWriteReview} />

        <ActionButton icon="share-variant-outline" label="Share" onPress={onShare} />
      </View>
    </View>
  );
};

const ActionButton = ({
  icon,
  label,
  onPress,
  active,
  loading
}: {
  icon: string;
  label: string;
  onPress: () => void;
  active?: boolean;
  loading?: boolean;
}) => (
  <TouchableOpacity
    onPress={onPress}
    className={`w-[65px] h-[65px] rounded-2xl items-center justify-center ${
      active ? 'border-red-400 bg-red-50' : ' bg-gray-200'
    }`}
  >
    {loading ? (
      <ActivityIndicator size="small" color="#ef4444" />
    ) : (
      <>
        <Icon
          name={icon}
          size={22}
          color={active ? '#ef4444' : '#374151'}
        />
        <Text className="text-[11px] mt-1 text-gray-600 font-medium">
          {label}
        </Text>
      </>
    )}
  </TouchableOpacity>
);

export default BusinessInfoSection;

import React from 'react';
import { View, TouchableOpacity, Image, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { launchImageLibrary, ImagePickerResponse, MediaType } from 'react-native-image-picker';
import { AdType } from './AdTypeSelector';

interface ImageUploadSectionProps {
  adType: AdType;
  imagePreview: string | null;
  existingImageUrl: string | null;
  onImageChange: (uri: string, file: any) => void;
  submitting: boolean;
  error?: string;
  mode: 'create' | 'edit';
}

export default function ImageUploadSection({
  adType,
  imagePreview,
  existingImageUrl,
  onImageChange,
  submitting,
  error,
  mode,
}: ImageUploadSectionProps) {
  const getRecommendedSizes = () => {
    if (adType === 'CATEGORY' || adType === 'BUSINESS_LISTING' || adType === 'BLOG_LISTING') {
      return 'Sidebar Ad: 300 × 350 pixels (vertical format)';
    }
    if (adType === 'TOP' || adType === 'FOOTER' || adType === 'HOMEPAGE') {
      return 'Horizontal Banner: 1278 × 184 pixels (wide banner)';
    }
    if (adType === 'HERO_STRIP') {
      return 'Hero Strip: 1278 × 184 pixels (wide banner)';
    }
    return 'Recommended: 1278 × 184 pixels';
  };

  const getFormatLabel = () => {
    if (adType === 'CATEGORY' || adType === 'BUSINESS_LISTING' || adType === 'BLOG_LISTING') {
      return 'Sidebar';
    }
    if (adType === 'HOMEPAGE') {
      return 'Homepage Banner';
    }
    if (adType === 'HERO_STRIP') {
      return 'Hero Strip';
    }
    if (adType === 'TOP') {
      return 'Top Banner';
    }
    return 'Footer Banner';
  };

  const handleImagePick = () => {
    launchImageLibrary(
      {
        mediaType: 'photo' as MediaType,
        quality: 0.8,
        selectionLimit: 1,
      },
      (response: ImagePickerResponse) => {
        if (response.didCancel || !response.assets || response.assets.length === 0) {
          return;
        }

        const asset = response.assets[0];
        if (!asset.uri) return;

        // Check file size (5MB limit)
        if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
          Alert.alert('Error', 'Image size should be less than 5MB');
          return;
        }

        onImageChange(asset.uri, asset);
      }
    );
  };

  const imageHeight = adType === 'CATEGORY' || 
                      adType === 'BUSINESS_LISTING' || 
                      adType === 'BLOG_LISTING'
    ? 350 
    : 184;

  return (
    <View className="mb-4">
      <Text className="text-lg font-semibold text-gray-900 mb-2">Advertisement Image</Text>
      
      <View className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg mb-4">
        <Text className="text-sm font-medium text-yellow-900 mb-1">
          Recommended Image Sizes:
        </Text>
        <Text className="text-xs text-yellow-800">{getRecommendedSizes()}</Text>
      </View>

      {(imagePreview || existingImageUrl) && (
        <View className="mb-4 rounded-lg overflow-hidden border border-gray-200 bg-gray-100">
          <Image
            source={{ uri: imagePreview || existingImageUrl || '' }}
            className="w-full"
            style={{ height: imageHeight }}
            resizeMode="contain"
          />
          <Text className="mt-2 text-xs text-center text-gray-500">
            {imagePreview ? (mode === 'create' ? 'Preview' : 'New Image Preview') : 'Current Image'} ({getFormatLabel()} format)
          </Text>
        </View>
      )}

      <TouchableOpacity
        onPress={handleImagePick}
        disabled={submitting}
        className="border-2 border-dashed border-gray-300 rounded-lg p-6 items-center justify-center"
        style={{ opacity: submitting ? 0.5 : 1 }}
      >
        <Icon name="upload" size={40} color="#9ca3af" />
        <Text className="mt-2 text-sm font-medium text-gray-700">
          {imagePreview || existingImageUrl ? 'Click to change image' : 'Click to upload banner image'}
        </Text>
        <Text className="mt-1 text-xs text-gray-500">JPG, PNG up to 5MB</Text>
      </TouchableOpacity>

      {error && (
        <Text className="mt-2 text-sm text-red-600">{error}</Text>
      )}
    </View>
  );
}


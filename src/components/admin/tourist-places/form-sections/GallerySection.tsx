import React from 'react';
import { View, TouchableOpacity, Image, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../../common/Text';
import { launchImageLibrary, ImagePickerResponse, MediaType } from 'react-native-image-picker';

interface GalleryImage {
  url?: string;
  preview?: string;
  uri?: string;
}

interface GallerySectionProps {
  images: GalleryImage[];
  onImagesChange: (images: GalleryImage[]) => void;
}

export default function GallerySection({ images, onImagesChange }: GallerySectionProps) {
  const pickImages = () => {
    launchImageLibrary(
      {
        mediaType: 'photo' as MediaType,
        quality: 0.8,
        selectionLimit: 10,
      },
      (response: ImagePickerResponse) => {
        if (response.didCancel || !response.assets || response.assets.length === 0) {
          return;
        }
        const newImages = response.assets.map((asset) => ({
          uri: asset.uri,
          preview: asset.uri,
        }));
        onImagesChange([...images, ...newImages]);
      }
    );
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    onImagesChange(newImages);
  };

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4">
      <Text className="text-lg font-bold text-gray-900 mb-4">Gallery Images</Text>
      
      {images.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
          <View className="flex-row gap-2">
            {images.map((image, index) => (
              <View key={index} className="relative w-24 h-24 rounded-lg overflow-hidden">
                <Image
                  source={{ uri: image.uri || image.url || image.preview }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
                <TouchableOpacity
                  onPress={() => removeImage(index)}
                  className="absolute top-1 right-1 bg-red-500 rounded-full p-1"
                >
                  <Icon name="close" size={14} color="white" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      <TouchableOpacity
        onPress={pickImages}
        className="border-2 border-dashed border-gray-300 rounded-lg p-4 items-center"
      >
        <Icon name="image-plus" size={32} color="#6b7280" />
        <Text className="text-sm text-gray-600 mt-2">
          {images.length > 0 ? 'Add More Images' : 'Add Gallery Images'}
        </Text>
        <Text className="text-xs text-gray-500 mt-1">Up to 10 images</Text>
      </TouchableOpacity>
    </View>
  );
}


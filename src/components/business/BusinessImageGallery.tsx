import React, { useState } from 'react';
import { View, Image, TouchableOpacity, Modal, Dimensions, ScrollView, StatusBar } from 'react-native';
import { IconButton } from 'react-native-paper';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { Business } from '../../services/business.service';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  business: Business;
}

const BusinessImageGallery: React.FC<Props> = ({ business }) => {
  const navigation = useNavigation();
  const [showLightbox, setShowLightbox] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Helper function to extract URL from image (handles both string and object formats)
  const getImageUrl = (image: string | { url: string; alt?: string } | null | undefined): string | null => {
    if (!image) return null;
    if (typeof image === 'string') return image;
    if (typeof image === 'object' && 'url' in image) return image.url;
    return null;
  };

  // Combine all images and extract URLs
  const allImages = [
    getImageUrl(business.coverImage),
    getImageUrl(business.logo),
    ...(business.images || []).map(getImageUrl),
  ].filter((url): url is string => url !== null);

  if (allImages.length === 0) {
    return (
      <View className="w-full h-64 bg-gray-300 items-center justify-center">
        <Icon name="image-off" size={64} color="#999999" />
        <Text className="text-gray-500 mt-2">No images available</Text>
      </View>
    );
  }

  const handleImagePress = (index: number) => {
    setSelectedIndex(index);
    setShowLightbox(true);
  };

  return (
    <>
      {/* Main Image */}
      <View className="relative">
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => handleImagePress(0)}
        >
          <Image
            source={{ uri: allImages[0] }}
            className="w-full h-72"
            resizeMode="cover"
          />
          
          {/* Back Button */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="absolute top-4 left-4 bg-black/60 rounded-full p-2"
            style={{ elevation: 5 }}
          >
            <Icon name="arrow-left" size={24} color="#ffffff" />
          </TouchableOpacity>

          {/* Image Counter Badge */}
          {allImages.length > 1 && (
            <View className="absolute bottom-4 right-4 bg-black/70 px-3 py-2 rounded-full flex-row items-center">
              <Icon name="image-multiple" size={16} color="#ffffff" />
              <Text className="text-white font-semibold ml-1">
                {allImages.length}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Thumbnails Row (if more than 1 image) */}
        {allImages.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="absolute bottom-0 left-0 right-0 bg-black/50 py-2 px-2"
            contentContainerStyle={{ gap: 8 }}
          >
            {allImages.slice(0, 5).map((image, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleImagePress(index)}
                className={`rounded-lg overflow-hidden ${
                  index === 0 ? 'border-2 border-white' : ''
                }`}
              >
                <Image
                  source={{ uri: image }}
                  className="w-16 h-16"
                  resizeMode="cover"
                />
              </TouchableOpacity>
            ))}
            {allImages.length > 5 && (
              <TouchableOpacity
                onPress={() => handleImagePress(5)}
                className="w-16 h-16 bg-black/70 items-center justify-center rounded-lg"
              >
                <Text className="text-white font-bold">+{allImages.length - 5}</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        )}
      </View>

      {/* Lightbox Modal */}
      <Modal
        visible={showLightbox}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLightbox(false)}
      >
        <View className="flex-1 bg-black">
          <StatusBar barStyle="light-content" backgroundColor="#000000" />
          
          {/* Header */}
          <View className="absolute top-0 left-0 right-0 z-10 flex-row items-center justify-between px-4 pt-12 pb-4 bg-black/50">
            <Text className="text-white text-lg font-semibold">
              {selectedIndex + 1} / {allImages.length}
            </Text>
            <IconButton
              icon="close"
              iconColor="#ffffff"
              size={28}
              onPress={() => setShowLightbox(false)}
            />
          </View>

          {/* Image Viewer */}
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
              setSelectedIndex(index);
            }}
            contentOffset={{ x: selectedIndex * SCREEN_WIDTH, y: 0 }}
          >
            {allImages.map((image, index) => (
              <View
                key={index}
                style={{ width: SCREEN_WIDTH }}
                className="items-center justify-center"
              >
                <Image
                  source={{ uri: image }}
                  style={{ width: SCREEN_WIDTH, height: '100%' }}
                  resizeMode="contain"
                />
              </View>
            ))}
          </ScrollView>

          {/* Thumbnails at bottom */}
          <View className="absolute bottom-0 left-0 right-0 bg-black/70 py-3">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 8, gap: 8 }}
            >
              {allImages.map((image, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => setSelectedIndex(index)}
                  className={`rounded overflow-hidden ${
                    index === selectedIndex ? 'border-2 border-white' : 'opacity-60'
                  }`}
                >
                  <Image
                    source={{ uri: image }}
                    className="w-16 h-16"
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default BusinessImageGallery;


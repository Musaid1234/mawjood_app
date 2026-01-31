import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Image, Alert, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { BusinessFormData } from '../BusinessForm';
import { launchImageLibrary, ImagePickerResponse, MediaType } from 'react-native-image-picker';

interface ImageUploadSectionProps {
  values: BusinessFormData;
  setFieldValue: (field: string, value: any) => void;
  mode?: 'create' | 'edit';
}

interface GalleryImage {
  uri: string;
  alt?: string;
}

const ImageUploadSection: React.FC<ImageUploadSectionProps> = ({
  values,
  setFieldValue,
  mode = 'create',
}) => {
  const [logoUri, setLogoUri] = useState<string | null>(null);
  const [coverUri, setCoverUri] = useState<string | null>(null);
  const [galleryUris, setGalleryUris] = useState<GalleryImage[]>([]);

  useEffect(() => {
    if (mode === 'edit') {
      if (values.existingLogo) {
        setLogoUri(typeof values.existingLogo === 'string' ? values.existingLogo : values.existingLogo);
      }
      if (values.existingCoverImage) {
        setCoverUri(typeof values.existingCoverImage === 'string' ? values.existingCoverImage : values.existingCoverImage);
      }
      if (values.existingImages && values.existingImages.length > 0) {
        const formattedImages = values.existingImages.map((img: any) => ({
          uri: typeof img === 'string' ? img : img.url || img.uri,
          alt: typeof img === 'string' ? '' : img.alt || '',
        }));
        setGalleryUris(formattedImages);
      }
    }
  }, [mode, values.existingLogo, values.existingCoverImage, values.existingImages]);

  const pickImage = (type: 'logo' | 'cover' | 'gallery') => {
    const options = {
      mediaType: 'photo' as MediaType,
      quality: 0.8 as const,
      selectionLimit: type === 'gallery' ? 10 : 1,
    };

    launchImageLibrary(options, (response: ImagePickerResponse) => {
      if (response.didCancel || !response.assets || response.assets.length === 0) {
        return;
      }

      if (type === 'logo') {
        const asset = response.assets[0];
        if (asset.uri) {
          setLogoUri(asset.uri);
          setFieldValue('logo', {
            uri: asset.uri,
            type: asset.type || 'image/jpeg',
            name: asset.fileName || 'logo.jpg',
          });
          setFieldValue('existingLogo', null);
        }
      } else if (type === 'cover') {
        const asset = response.assets[0];
        if (asset.uri) {
          setCoverUri(asset.uri);
          setFieldValue('coverImage', {
            uri: asset.uri,
            type: asset.type || 'image/jpeg',
            name: asset.fileName || 'cover.jpg',
          });
          setFieldValue('existingCoverImage', null);
        }
      } else if (type === 'gallery') {
        const newImages = response.assets
          .filter((asset) => asset.uri)
          .map((asset) => ({ uri: asset.uri!, alt: '' }));
        setGalleryUris((prev) => [...prev, ...newImages]);
        const files = response.assets
          .filter((asset) => asset.uri)
          .map((asset) => ({
            uri: asset.uri!,
            type: asset.type || 'image/jpeg',
            name: asset.fileName || `gallery_${Date.now()}.jpg`,
          }));
        setFieldValue('images', [...(values.images || []), ...files]);
      }
    });
  };

  const removeImage = (type: 'logo' | 'cover' | 'gallery', index?: number) => {
    if (type === 'logo') {
      setLogoUri(null);
      setFieldValue('logo', null);
      setFieldValue('existingLogo', null);
    } else if (type === 'cover') {
      setCoverUri(null);
      setFieldValue('coverImage', null);
      setFieldValue('existingCoverImage', null);
    } else if (type === 'gallery' && index !== undefined) {
      const newUris = [...galleryUris];
      newUris.splice(index, 1);
      setGalleryUris(newUris);
      const newImages = [...(values.images || [])];
      newImages.splice(index, 1);
      setFieldValue('images', newImages);
      if (index < (values.existingImages?.length || 0)) {
        const newExisting = [...(values.existingImages || [])];
        newExisting.splice(index, 1);
        setFieldValue('existingImages', newExisting);
      }
    }
  };

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      <View className="flex-row items-center gap-3 mb-4">
        <View className="p-2 bg-pink-50 rounded-lg">
          <Icon name="image-outline" size={20} color="#ec4899" />
        </View>
        <Text className="text-xl font-bold text-gray-900">Logo & Gallery</Text>
      </View>

      <View className="space-y-4">
        {/* Logo and Cover */}
        <View className="flex-row gap-4">
          {/* Logo */}
          <View className="flex-1">
            <Text className="text-sm font-medium text-gray-700 mb-2">Upload Logo</Text>
            <TouchableOpacity
              onPress={() => pickImage('logo')}
              className="h-32 border-2 border-dashed border-gray-300 rounded-lg items-center justify-center bg-gray-50"
            >
              {logoUri ? (
                <View className="relative w-full h-full">
                  <Image source={{ uri: logoUri }} className="w-full h-full rounded-lg" resizeMode="contain" />
                  <TouchableOpacity
                    onPress={() => removeImage('logo')}
                    className="absolute top-2 right-2 bg-red-500 rounded-full p-1"
                  >
                    <Icon name="close" size={16} color="#fff" />
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <Icon name="cloud-upload-outline" size={32} color="#9ca3af" />
                  <Text className="text-sm text-gray-500 mt-2">Upload Logo</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Cover */}
          <View className="flex-1">
            <Text className="text-sm font-medium text-gray-700 mb-2">Featured Image</Text>
            <TouchableOpacity
              onPress={() => pickImage('cover')}
              className="h-32 border-2 border-dashed border-gray-300 rounded-lg items-center justify-center bg-gray-50"
            >
              {coverUri ? (
                <View className="relative w-full h-full">
                  <Image source={{ uri: coverUri }} className="w-full h-full rounded-lg" resizeMode="cover" />
                  <TouchableOpacity
                    onPress={() => removeImage('cover')}
                    className="absolute top-2 right-2 bg-red-500 rounded-full p-1"
                  >
                    <Icon name="close" size={16} color="#fff" />
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <Icon name="cloud-upload-outline" size={32} color="#9ca3af" />
                  <Text className="text-sm text-gray-500 mt-2">Upload Cover</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Gallery */}
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">Image Gallery</Text>
          <TouchableOpacity
            onPress={() => pickImage('gallery')}
            className="h-24 border-2 border-dashed border-gray-300 rounded-lg items-center justify-center bg-gray-50"
          >
            <Icon name="image-multiple-outline" size={24} color="#9ca3af" />
            <Text className="text-sm text-gray-500 mt-1">Add Gallery Images</Text>
          </TouchableOpacity>
        </View>

        {/* Gallery Preview */}
        {galleryUris.length > 0 && (
          <View>
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Gallery Images ({galleryUris.length})
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {galleryUris.map((img, index) => (
                <View key={index} className="relative">
                  <Image
                    source={{ uri: img.uri }}
                    className="w-20 h-20 rounded-lg"
                    resizeMode="cover"
                  />
                  <TouchableOpacity
                    onPress={() => removeImage('gallery', index)}
                    className="absolute -top-1 -right-1 bg-red-500 rounded-full p-1"
                  >
                    <Icon name="close" size={12} color="#fff" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

export default ImageUploadSection;


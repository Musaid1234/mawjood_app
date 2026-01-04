import React from 'react';
import { View, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface ProfilePictureSectionProps {
  avatar: string | null;
  displayName: string;
  uploading: boolean;
  onUploadPress: () => void;
}

export const ProfilePictureSection: React.FC<ProfilePictureSectionProps> = ({
  avatar,
  displayName,
  uploading,
  onUploadPress,
}) => {
  return (
    <View className="bg-white mx-4 mt-4 rounded-lg border border-gray-200 p-4">
      <Text className="text-base font-semibold text-gray-900 mb-4">
        Profile Picture
      </Text>

      <View className="items-center mb-4">
        <View className="relative">
          {avatar ? (
            <Image
              source={{ uri: avatar }}
              className="w-24 h-24 rounded-full"
              resizeMode="cover"
            />
          ) : (
            <View className="w-24 h-24 rounded-full bg-gray-200 items-center justify-center">
              <Icon name="account" size={48} color="#9ca3af" />
            </View>
          )}
          {uploading && (
            <View className="absolute inset-0 bg-black/50 rounded-full items-center justify-center">
              <ActivityIndicator size="small" color="#ffffff" />
            </View>
          )}
          <TouchableOpacity
            onPress={onUploadPress}
            disabled={uploading}
            className="absolute -bottom-1 -right-1 bg-[#1c4233] rounded-full p-2 border-2 border-white"
          >
            <Icon name="pencil" size={16} color="#ffffff" />
          </TouchableOpacity>
        </View>

        <Text className="text-base font-medium text-gray-900 mt-3">
          {displayName}
        </Text>
      </View>

      <TouchableOpacity
        onPress={onUploadPress}
        disabled={uploading}
        className="bg-[#1c4233] rounded-lg py-3 px-4 flex-row items-center justify-center mb-2"
      >
        <Icon name="camera" size={20} color="#ffffff" style={{ marginRight: 8 }} />
        <Text className="text-white font-medium">Upload Photo</Text>
      </TouchableOpacity>

      <Text className="text-xs text-gray-500 text-center">
        JPG, PNG, GIF up to 5MB
      </Text>
    </View>
  );
};


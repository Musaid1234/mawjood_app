import React from 'react';
import { View, TouchableOpacity, Share, Linking, Alert } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface BlogShareSectionProps {
  title: string;
  slug: string;
}

export const BlogShareSection: React.FC<BlogShareSectionProps> = ({ title, slug }) => {
  // Construct share URL (you may need to adjust this based on your app's URL structure)
  const shareUrl = `https://mawjood.com/blog/${slug}`;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${title}\n\n${shareUrl}`,
        title: title,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleTwitterShare = () => {
    const url = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;
    Linking.openURL(url).catch((err) => {
      console.error('Error opening Twitter:', err);
      Alert.alert('Error', 'Could not open Twitter');
    });
  };

  const handleFacebookShare = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    Linking.openURL(url).catch((err) => {
      console.error('Error opening Facebook:', err);
      Alert.alert('Error', 'Could not open Facebook');
    });
  };

  const handleLinkedInShare = () => {
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
    Linking.openURL(url).catch((err) => {
      console.error('Error opening LinkedIn:', err);
      Alert.alert('Error', 'Could not open LinkedIn');
    });
  };

  const handleCopyLink = async () => {
    try {
      await Share.share({
        message: shareUrl,
        title: 'Copy link',
      });
    } catch (error) {
      console.error('Error copying link:', error);
    }
  };

  return (
    <View className="px-4 py-6 border-t border-gray-200 bg-white">
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center gap-2">
          <Icon name="share-variant" size={20} color="#4b5563" />
          <Text className="text-base font-semibold text-gray-700">
            Share this article
          </Text>
        </View>
      </View>

      <View className="flex-row flex-wrap gap-3">
        {/* Native Share */}
        <TouchableOpacity
          onPress={handleShare}
          className="flex-row items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg bg-white"
        >
          <Icon name="share" size={18} color="#4b5563" />
          <Text className="text-sm font-medium text-gray-700">Share</Text>
        </TouchableOpacity>

        {/* Twitter */}
        <TouchableOpacity
          onPress={handleTwitterShare}
          className="flex-row items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg bg-white"
        >
          <Icon name="twitter" size={18} color="#1DA1F2" />
          <Text className="text-sm font-medium text-[#1DA1F2]">Twitter</Text>
        </TouchableOpacity>

        {/* Facebook */}
        <TouchableOpacity
          onPress={handleFacebookShare}
          className="flex-row items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg bg-white"
        >
          <Icon name="facebook" size={18} color="#1877F2" />
          <Text className="text-sm font-medium text-[#1877F2]">Facebook</Text>
        </TouchableOpacity>

        {/* LinkedIn */}
        <TouchableOpacity
          onPress={handleLinkedInShare}
          className="flex-row items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg bg-white"
        >
          <Icon name="linkedin" size={18} color="#0A66C2" />
          <Text className="text-sm font-medium text-[#0A66C2]">LinkedIn</Text>
        </TouchableOpacity>

        {/* Copy Link */}
        <TouchableOpacity
          onPress={handleCopyLink}
          className="flex-row items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg bg-white"
        >
          <Icon name="content-copy" size={18} color="#4b5563" />
          <Text className="text-sm font-medium text-gray-700">Copy</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};


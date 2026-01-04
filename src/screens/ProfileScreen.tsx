import React, { useState, useEffect } from 'react';
import { View, ScrollView, TouchableOpacity, ActivityIndicator, StatusBar } from 'react-native';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { launchImageLibrary, ImagePickerResponse, MediaType } from 'react-native-image-picker';
import { useAuthStore } from '../store/authStore';
import { settingsService, UserProfile } from '../services/settings.service';
import Toast from 'react-native-toast-message';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  ProfileHeader,
  ProfilePictureSection,
  PersonalInformationSection,
} from '../components/profile';




const ProfileScreen = () => {
  const queryClient = useQueryClient();
  const { user, setUser } = useAuthStore();
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const { data: profile, isLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: () => settingsService.getProfile(),
  });

  useEffect(() => {
    if (profile) {
      setFirstName(profile.firstName);
      setLastName(profile.lastName);
      setEmail(profile.email || '');
      setPhone(profile.phone || '');
    } else if (user) {
      // Fallback to user from auth store if profile not loaded yet
      setFirstName(user.firstName);
      setLastName(user.lastName);
      setEmail(user.email || '');
      setPhone(user.phone || '');
    }
  }, [profile, user]);

  const updateProfileMutation = useMutation({
    mutationFn: settingsService.updateProfile,
    onSuccess: (data) => {
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Profile updated successfully',
      });
      // Convert UserProfile to User type
      const updatedUser = {
        ...data,
        email: data.email || '',
        phone: data.phone || '',
        role: data.role as 'USER' | 'BUSINESS_OWNER' | 'ADMIN',
        status: data.status as 'ACTIVE' | 'INACTIVE' | 'SUSPENDED',
      };
      setUser(updatedUser);
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      setUploadingAvatar(false);
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to update profile',
      });
      setUploadingAvatar(false);
    },
  });

  const handleAvatarUpload = () => {
    const options = {
      mediaType: 'photo' as MediaType,
      quality: 0.8 as const,
      maxWidth: 1024,
      maxHeight: 1024,
    };

    launchImageLibrary(options, (response: ImagePickerResponse) => {
      if (response.didCancel) return;

      if (response.errorMessage) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.errorMessage,
        });
        return;
      }

      const asset = response.assets?.[0];
      if (!asset) return;

      // Check file size (5MB limit)
      if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Image size should be less than 5MB',
        });
        return;
      }

      setUploadingAvatar(true);
      updateProfileMutation.mutate({
        firstName: firstName || profile?.firstName || '',
        lastName: lastName || profile?.lastName || '',
        avatar: {
          uri: asset.uri!,
          type: asset.type || 'image/jpeg',
          fileName: asset.fileName || `photo_${Date.now()}.jpg`,
        },
      });
    });
  };

  const handleSaveProfile = () => {
    if (!firstName || !lastName) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'First name and last name are required',
      });
      return;
    }

    const updateData: {
      firstName: string;
      lastName: string;
      email?: string;
      phone?: string;
    } = {
      firstName,
      lastName,
    };

    // Only include email if it's changed and not verified
    if (!profile?.emailVerified && email !== (profile?.email || '')) {
      updateData.email = email.trim() || undefined;
    }

    // Only include phone if it's changed and not verified
    if (!profile?.phoneVerified && phone !== (profile?.phone || '')) {
      updateData.phone = phone.trim() || undefined;
    }

    updateProfileMutation.mutate(updateData);
  };

  if (isLoading) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-gray-50">
        <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#1c4233" />
          <Text className="text-gray-600 mt-4">Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const displayName = profile
    ? `${profile.firstName} ${profile.lastName}`
    : user
      ? `${user.firstName} ${user.lastName}`
      : 'User';

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />

      <ProfileHeader />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        className="flex-1"
      >
        <ProfilePictureSection
          avatar={profile?.avatar || user?.avatar || null}
          displayName={displayName}
          uploading={uploadingAvatar}
          onUploadPress={handleAvatarUpload}
        />

        <PersonalInformationSection
          firstName={firstName}
          lastName={lastName}
          email={email}
          phone={phone}
          emailVerified={profile?.emailVerified || false}
          phoneVerified={profile?.phoneVerified || false}
          hasEmail={!!profile?.email}
          hasPhone={!!profile?.phone}
          onFirstNameChange={setFirstName}
          onLastNameChange={setLastName}
          onEmailChange={setEmail}
          onPhoneChange={setPhone}
        />

        {/* Save Changes Button */}
        <TouchableOpacity
          onPress={handleSaveProfile}
          disabled={updateProfileMutation.isPending}
          className="bg-[#1c4233] rounded-lg py-4 mx-4 mt-6 mb-4 flex-row items-center justify-center"
          style={{ opacity: updateProfileMutation.isPending ? 0.6 : 1 }}
        >
          {updateProfileMutation.isPending ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Icon name="content-save" size={20} color="#ffffff" style={{ marginRight: 8 }} />
          )}
          <Text className="text-white font-semibold text-base">
            Save Changes
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;

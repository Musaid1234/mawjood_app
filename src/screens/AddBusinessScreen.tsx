import React, { useRef } from 'react';
import { View, TouchableOpacity, StatusBar, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../components/common/Text';
import BusinessForm, { BusinessFormRef, BusinessFormData } from '../components/business/BusinessForm';
import { categoryService } from '../services/category.service';
import { API_ENDPOINTS } from '../config/api.config';
import axiosInstance from '../lib/axios';
import Toast from 'react-native-toast-message';

const AddBusinessScreen = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const formRef = useRef<BusinessFormRef>(null);

  const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryService.fetchCategories(),
  });

  const createMutation = useMutation({
    mutationFn: async (data: BusinessFormData) => {
      // Filter out closed days from working hours
      const filteredWorkingHours: any = {};
      Object.entries(data.workingHours).forEach(([day, hours]: any) => {
        if (!hours.isClosed) {
          filteredWorkingHours[day] = {
            open: hours.open,
            close: hours.close,
          };
        }
      });

      // Combine country code with phone numbers
      const phoneWithCode =
        data.phoneCountryCode && data.phone
          ? `${data.phoneCountryCode}${data.phone}`
          : data.phone;

      const whatsappWithCode =
        data.whatsappCountryCode && data.whatsapp
          ? `${data.whatsappCountryCode}${data.whatsapp}`
          : undefined;

      // Prepare FormData
      const formData = new FormData();

      // Append basic fields
      formData.append('name', data.name);
      formData.append('slug', data.slug);
      if (data.description) formData.append('description', data.description);
      formData.append('email', data.email);
      formData.append('phone', phoneWithCode);
      if (whatsappWithCode) formData.append('whatsapp', whatsappWithCode);
      if (data.website) formData.append('website', data.website);
      formData.append('address', data.address);
      if (data.latitude) formData.append('latitude', parseFloat(data.latitude).toString());
      if (data.longitude) formData.append('longitude', parseFloat(data.longitude).toString());
      formData.append('categoryId', data.categoryId);
      if (data.countryId) formData.append('countryId', data.countryId);
      if (data.regionId) formData.append('regionId', data.regionId);
      formData.append('cityId', data.cityId);
      if (data.crNumber) formData.append('crNumber', data.crNumber);

      // Append working hours
      if (Object.keys(filteredWorkingHours).length > 0) {
        formData.append('workingHours', JSON.stringify(filteredWorkingHours));
      }

      // Append meta fields
      if (data.metaTitle) formData.append('metaTitle', data.metaTitle);
      if (data.metaDescription) formData.append('metaDescription', data.metaDescription);

      // Append keywords
      if (data.keywords && data.keywords.length > 0) {
        formData.append('keywords', JSON.stringify(data.keywords));
      }

      // Append alt tags
      if (data.logoAlt) formData.append('logoAlt', data.logoAlt);
      if (data.coverImageAlt) formData.append('coverImageAlt', data.coverImageAlt);

      // Append files
      if (data.logo && typeof data.logo === 'object' && data.logo.uri) {
        formData.append('logo', {
          uri: data.logo.uri,
          type: data.logo.type || 'image/jpeg',
          name: data.logo.name || 'logo.jpg',
        } as any);
      }
      if (data.coverImage && typeof data.coverImage === 'object' && data.coverImage.uri) {
        formData.append('coverImage', {
          uri: data.coverImage.uri,
          type: data.coverImage.type || 'image/jpeg',
          name: data.coverImage.name || 'cover.jpg',
        } as any);
      }

      // Append gallery images
      if (data.images && Array.isArray(data.images)) {
        data.images.forEach((image: any) => {
          if (image && typeof image === 'object' && image.uri) {
            formData.append('images', {
              uri: image.uri,
              type: image.type || 'image/jpeg',
              name: image.name || 'gallery.jpg',
            } as any);
          }
        });
      }

      // Handle image alt tags
      if (data.galleryImages && Array.isArray(data.galleryImages)) {
        const imageAlts = data.galleryImages.map((img) => img?.alt || '');
        if (imageAlts.length > 0) {
          formData.append('imageAlts', JSON.stringify(imageAlts));
        }
      }

      // Call the business service using axios
      const response = await axiosInstance.post('/api/businesses', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data.data;
    },
    onSuccess: () => {
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Business listing created successfully! Pending admin approval.',
      });
      queryClient.invalidateQueries({ queryKey: ['my-businesses'] });
      navigation.goBack();
    },
    onError: (error: any) => {
      console.error('Create business error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.message || 'Failed to create business listing',
      });
    },
  });

  const handleSubmit = async (data: BusinessFormData) => {
    await createMutation.mutateAsync(data);
  };

  const handleFormSubmit = async () => {
    if (formRef.current) {
      await formRef.current.submit();
    }
  };

  if (categoriesLoading) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-primary-50">
        <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
        <View className="absolute top-4 left-4 z-10">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="bg-white rounded-full p-2 shadow-md"
          >
            <Icon name="arrow-left" size={24} color="#1c4233" />
          </TouchableOpacity>
        </View>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#1c4233" />
          <Text className="text-gray-600 mt-4">Loading form...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-primary-50">
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />

      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-4 bg-white border-b border-gray-200">
        <View className="flex-row items-center gap-3">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="bg-gray-100 rounded-full p-2"
          >
            <Icon name="arrow-left" size={24} color="#1c4233" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-bold text-gray-900">Add New Listing</Text>
            <Text className="text-sm text-gray-500">Fill in the details below</Text>
          </View>
        </View>
      </View>

      {/* Form */}
      <BusinessForm
        ref={formRef}
        categories={categoriesData || []}
        onSubmit={handleSubmit}
        isSubmitting={createMutation.isPending}
        mode="create"
      />

      {/* Submit Button */}
      <View className="px-4 py-4 bg-white border-t border-gray-200">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-xs text-gray-600 flex-1">
            Your listing will be reviewed by our team before going live
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleFormSubmit}
          disabled={createMutation.isPending}
          className={`flex-row items-center justify-center px-6 py-3 rounded-lg ${
            createMutation.isPending ? 'bg-gray-300' : 'bg-[#1c4233]'
          }`}
          style={{
            backgroundColor: createMutation.isPending ? '#d1d5db' : '#1c4233',
          }}
        >
          {createMutation.isPending ? (
            <>
              <ActivityIndicator color="#fff" />
              <Text className="text-white font-semibold ml-2">Creating...</Text>
            </>
          ) : (
            <>
              <Icon name="content-save" size={20} color="#fff" />
              <Text className="text-white font-semibold ml-2">Create Listing</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default AddBusinessScreen;


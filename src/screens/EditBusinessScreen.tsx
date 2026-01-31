import React, { useRef, useEffect, useMemo } from 'react';
import { View, TouchableOpacity, StatusBar, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../components/common/Text';
import BusinessForm, { BusinessFormRef, BusinessFormData } from '../components/business/BusinessForm';
import { categoryService } from '../services/category.service';
import { businessService, Business } from '../services/business.service';
import axiosInstance from '../lib/axios';
import Toast from 'react-native-toast-message';

const EditBusinessScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const formRef = useRef<BusinessFormRef>(null);
  const businessId = (route.params as any)?.businessId;

  const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryService.fetchCategories(),
  });

  const { data: businessData, isLoading: businessLoading } = useQuery<Business>({
    queryKey: ['business', businessId],
    queryFn: () => businessService.getBusinessById(businessId),
    enabled: !!businessId,
  });

  // Helper function to parse phone number - same as web version
  const parsePhoneNumber = (phone: string | null | undefined): { countryCode: string; number: string } => {
    if (!phone) return { countryCode: '+966', number: '' };
    
    // Common country codes to check (ordered by length, longest first to avoid partial matches)
    const countryCodes = ['+966', '+971', '+965', '+974', '+973', '+968', '+961', '+962', '+234', '+20', '+91', '+92', '+44', '+33', '+49', '+81', '+86', '+61', '+27', '+1'];
    
    for (const code of countryCodes) {
      if (phone.startsWith(code)) {
        return {
          countryCode: code,
          number: phone.substring(code.length),
        };
      }
    }
    
    // Default to Saudi Arabia if no code found
    return { countryCode: '+966', number: phone };
  };

  // Transform Business to BusinessFormData
  const initialValues = useMemo<Partial<BusinessFormData>>(() => {
    if (!businessData) return {};

    // Parse phone numbers to extract country codes
    const phoneParsed = parsePhoneNumber(businessData.phone);
    const whatsappParsed = parsePhoneNumber(businessData.whatsapp);

    // Transform images
    const existingImages = businessData.images || [];
    const galleryImages = existingImages.map((img: any) => ({
      url: typeof img === 'string' ? img : img.url,
      alt: typeof img === 'string' ? '' : img.alt || '',
    }));

    // Transform working hours - same logic as web version
    const prepareWorkingHours = (workingHours: any): BusinessFormData['workingHours'] => {
      const defaultHours: BusinessFormData['workingHours'] = {
        monday: { open: '09:00', close: '18:00', isClosed: false },
        tuesday: { open: '09:00', close: '18:00', isClosed: false },
        wednesday: { open: '09:00', close: '18:00', isClosed: false },
        thursday: { open: '09:00', close: '18:00', isClosed: false },
        friday: { open: '09:00', close: '18:00', isClosed: false },
        saturday: { open: '09:00', close: '18:00', isClosed: false },
        sunday: { open: '09:00', close: '18:00', isClosed: false },
      };

      if (!workingHours) return defaultHours;

      // Mark days as closed if they don't exist in workingHours
      const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
      const result: BusinessFormData['workingHours'] = { ...defaultHours };

      days.forEach((day) => {
        if (workingHours[day]) {
          result[day as keyof typeof result] = {
            open: workingHours[day].open || '09:00',
            close: workingHours[day].close || '18:00',
            isClosed: false,
          };
        } else {
          result[day as keyof typeof result] = {
            open: '09:00',
            close: '18:00',
            isClosed: true, // Mark as closed if not in workingHours
          };
        }
      });

      return result;
    };

    return {
      name: businessData.name || '',
      slug: businessData.slug || '',
      description: businessData.description || '',
      email: businessData.email || '',
      phoneCountryCode: phoneParsed.countryCode,
      phone: phoneParsed.number,
      whatsappCountryCode: whatsappParsed.countryCode,
      whatsapp: whatsappParsed.number,
      website: businessData.website || '',
      address: businessData.address || '',
      latitude: businessData.latitude?.toString() || '',
      longitude: businessData.longitude?.toString() || '',
      categoryId: businessData.category?.id || '',
      // Location IDs - will be populated when city data is loaded
      countryId: '', // Will be set via LocationSection auto-population
      regionId: '', // Will be set via LocationSection auto-population
      cityId: businessData.city?.id || '',
      crNumber: businessData.crNumber || '',
      workingHours: prepareWorkingHours(businessData.workingHours),
      metaTitle: (businessData as any).metaTitle || '',
      metaDescription: (businessData as any).metaDescription || '',
      keywords: businessData.keywords || [],
      logoAlt: businessData.logoAlt || '',
      coverImageAlt: businessData.coverImageAlt || '',
      existingImages,
      galleryImages,
      existingLogo: businessData.logo,
      existingCoverImage: businessData.coverImage,
    };
  }, [businessData]);

  const updateMutation = useMutation({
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

      // Append new files only (existing ones are handled via existingImages)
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

      // Append new gallery images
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

      // Handle gallery images with alt tags
      if (data.galleryImages && Array.isArray(data.galleryImages)) {
        const imageAlts = data.galleryImages.map((img) => img?.alt || '');
        if (imageAlts.length > 0) {
          formData.append('imageAlts', JSON.stringify(imageAlts));
        }
        // Also append existing images as galleryImages
        formData.append('galleryImages', JSON.stringify(data.galleryImages));
      }

      // Call update business
      const response = await axiosInstance.put(`/api/businesses/${businessId}`, formData, {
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
        text2: 'Business listing updated successfully!',
      });
      queryClient.invalidateQueries({ queryKey: ['my-businesses'] });
      queryClient.invalidateQueries({ queryKey: ['business', businessId] });
      navigation.goBack();
    },
    onError: (error: any) => {
      console.error('Update business error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.response?.data?.message || error?.message || 'Failed to update business listing',
      });
    },
  });

  const handleSubmit = async (data: BusinessFormData) => {
    await updateMutation.mutateAsync(data);
  };

  const handleFormSubmit = async () => {
    if (formRef.current) {
      await formRef.current.submit();
    }
  };

  if (categoriesLoading || businessLoading) {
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

  if (!businessData) {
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
        <View className="flex-1 items-center justify-center px-4">
          <Icon name="alert-circle" size={64} color="#ef4444" />
          <Text className="text-xl font-bold text-gray-900 mt-4 text-center">
            Business not found
          </Text>
          <Text className="text-sm text-gray-600 mt-2 text-center">
            The business listing you're trying to edit doesn't exist.
          </Text>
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
            <Text className="text-xl font-bold text-gray-900">Edit Listing</Text>
            <Text className="text-sm text-gray-500">Update your business details</Text>
          </View>
        </View>
      </View>

      {/* Form */}
      <BusinessForm
        ref={formRef}
        initialValues={initialValues}
        categories={categoriesData || []}
        onSubmit={handleSubmit}
        isSubmitting={updateMutation.isPending}
        mode="edit"
      />

      {/* Submit Button */}
      <View className="px-4 py-4 bg-white border-t border-gray-200">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-xs text-gray-600 flex-1">
            Changes will be reviewed by our team
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleFormSubmit}
          disabled={updateMutation.isPending}
          className={`flex-row items-center justify-center px-6 py-3 rounded-lg ${
            updateMutation.isPending ? 'bg-gray-300' : 'bg-[#1c4233]'
          }`}
          style={{
            backgroundColor: updateMutation.isPending ? '#d1d5db' : '#1c4233',
          }}
        >
          {updateMutation.isPending ? (
            <>
              <ActivityIndicator color="#fff" />
              <Text className="text-white font-semibold ml-2">Updating...</Text>
            </>
          ) : (
            <>
              <Icon name="content-save" size={20} color="#fff" />
              <Text className="text-white font-semibold ml-2">Update Listing</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default EditBusinessScreen;


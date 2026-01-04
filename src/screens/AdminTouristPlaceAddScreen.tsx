import React, { useState } from 'react';
import { View, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../components/common/Text';
import Toast from 'react-native-toast-message';
import { touristPlaceService } from '../services/touristPlace.service';
import TouristPlaceForm from '../components/admin/tourist-places/TouristPlaceForm';

export default function AdminTouristPlaceAddScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createMutation = useMutation({
    mutationFn: (formData: FormData) => touristPlaceService.create(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminTouristPlaces'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'Tourist place created successfully' });
      navigation.goBack();
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to create tourist place' });
    },
  });

  const handleSubmit = async (formData: FormData) => {
    try {
      setIsSubmitting(true);
      await createMutation.mutateAsync(formData);
    } catch (error: any) {
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-primary-50">
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
      {/* Back Button */}
      <View className="absolute top-4 left-4 z-10">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="bg-white rounded-full p-2 shadow-md"
        >
          <Icon name="arrow-left" size={24} color="#1c4233" />
        </TouchableOpacity>
      </View>

      {/* Header */}
      <View className="px-4 pt-6 pb-4">
        <Text className="text-2xl font-bold text-gray-900 mb-1">Create New Tourist Place</Text>
        <Text className="text-sm text-gray-600">
          Fill in the details below to create a new tourist place guide
        </Text>
      </View>

      {/* Form */}
      <TouristPlaceForm onSubmit={handleSubmit} isSubmitting={isSubmitting} onCancel={() => navigation.goBack()} />
    </SafeAreaView>
  );
}


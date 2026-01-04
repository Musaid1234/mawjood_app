import React, { useState, useEffect } from 'react';
import { View, Modal, TouchableOpacity, TextInput, ScrollView, KeyboardAvoidingView, Platform, Dimensions } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { enquiryService, CreateEnquiryData } from '../../services/enquiry.service';
import { useAuthStore } from '../../store/authStore';
import Toast from 'react-native-toast-message';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface EnquiryModalProps {
  visible: boolean;
  onClose: () => void;
  businessId: string;
  businessName: string;
}

export const EnquiryModal: React.FC<EnquiryModalProps> = ({
  visible,
  onClose,
  businessId,
  businessName,
}) => {
  const { user } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [formData, setFormData] = useState<CreateEnquiryData & { message: string }>({
    businessId,
    name: user ? `${user.firstName} ${user.lastName}` : '',
    phone: user?.phone || '',
    email: user?.email || '',
    message: '',
  });

  useEffect(() => {
    if (visible && user) {
      setFormData({
        businessId,
        name: `${user.firstName} ${user.lastName}`,
        phone: user.phone || '',
        email: user.email || '',
        message: '',
      });
      setErrors({});
    }
  }, [visible, user, businessId]);

  const handleSubmit = async () => {
    if (!user) {
      Toast.show({
        type: 'error',
        text1: 'Login Required',
        text2: 'Please login to send an enquiry',
      });
      return;
    }

    const newErrors: { [key: string]: string } = {};
    if (!formData.name?.trim()) newErrors.name = 'Name is required';
    if (!formData.phone?.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.email?.trim()) newErrors.email = 'Email is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      // Only include message if it's not empty
      const enquiryData: CreateEnquiryData = {
        businessId: formData.businessId,
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        ...(formData.message?.trim() && { message: formData.message.trim() }),
      };

      await enquiryService.createEnquiry(enquiryData);
      
      Toast.show({
        type: 'success',
        text1: 'Enquiry Sent',
        text2: 'The business owner will contact you soon.',
      });

      // Reset form
      setFormData({
        businessId,
        name: user ? `${user.firstName} ${user.lastName}` : '',
        phone: user?.phone || '',
        email: user?.email || '',
        message: '',
      });
      setErrors({});
      onClose();
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to submit enquiry',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-black/50">
        <View
          className="bg-white rounded-t-3xl"
          style={{
            position: 'absolute',
            bottom: 0,
            width: '100%',
            maxHeight: SCREEN_HEIGHT * 0.85,
          }}
        >
          {/* Header */}
          <View className="flex-row justify-between items-center p-4 border-b border-gray-200">
            <View className="flex-1 pr-2">
              <Text className="text-xl font-bold text-gray-900">
                Send Enquiry
              </Text>
              <Text className="text-sm text-gray-500 mt-1" numberOfLines={1}>
                {businessName}
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              disabled={isSubmitting}
              className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center"
            >
              <Icon name="close" size={24} color="#1a1a1a" />
            </TouchableOpacity>
          </View>
  
          {/* Body */}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 16 }}
          >
            <Text className="text-sm text-gray-600 mb-4">
              Fill in the form below to send an enquiry to the business owner. They will contact you soon.
            </Text>
  
            {/* Name */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Name *
              </Text>
              <TextInput
                value={formData.name}
                onChangeText={(text) => {
                  setFormData({ ...formData, name: text });
                  if (errors.name) setErrors({ ...errors, name: '' });
                }}
                placeholder="Your full name"
                editable={!isSubmitting}
                style={{
                  borderWidth: 1,
                  borderRadius: 8,
                  padding: 12,
                  borderColor: errors.name ? '#ef4444' : '#d1d5db',
                }}
              />
              {errors.name && (
                <Text className="text-sm text-red-500 mt-1">{errors.name}</Text>
              )}
            </View>
  
            {/* Phone */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Phone Number *
              </Text>
              <TextInput
                value={formData.phone}
                onChangeText={(text) => {
                  setFormData({ ...formData, phone: text });
                  if (errors.phone) setErrors({ ...errors, phone: '' });
                }}
                placeholder="+966 5XX XXX XXX"
                keyboardType="phone-pad"
                editable={!isSubmitting}
                style={{
                  borderWidth: 1,
                  borderRadius: 8,
                  padding: 12,
                  borderColor: errors.phone ? '#ef4444' : '#d1d5db',
                }}
              />
              {errors.phone && (
                <Text className="text-sm text-red-500 mt-1">{errors.phone}</Text>
              )}
            </View>
  
            {/* Email */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </Text>
              <TextInput
                value={formData.email}
                onChangeText={(text) => {
                  setFormData({ ...formData, email: text });
                  if (errors.email) setErrors({ ...errors, email: '' });
                }}
                placeholder="your.email@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!isSubmitting}
                style={{
                  borderWidth: 1,
                  borderRadius: 8,
                  padding: 12,
                  borderColor: errors.email ? '#ef4444' : '#d1d5db',
                }}
              />
              {errors.email && (
                <Text className="text-sm text-red-500 mt-1">{errors.email}</Text>
              )}
            </View>
  
            {/* Message */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Message (Optional)
              </Text>
              <TextInput
                value={formData.message}
                onChangeText={(text) =>
                  setFormData({ ...formData, message: text })
                }
                placeholder="Tell the business owner what you're looking for..."
                multiline
                style={{
                  borderWidth: 1,
                  borderRadius: 8,
                  padding: 12,
                  minHeight: 100,
                  borderColor: '#d1d5db',
                }}
              />
            </View>
          </ScrollView>
  
          {/* Footer */}
          <View className="px-4 pb-6 pt-4 border-t border-gray-200 flex-row gap-3">
            <TouchableOpacity
              onPress={handleClose}
              disabled={isSubmitting}
              className="flex-1 border-2 border-gray-300 py-3 rounded-lg items-center"
            >
              <Text className="text-gray-700 font-semibold">Cancel</Text>
            </TouchableOpacity>
  
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={isSubmitting}
              className="flex-1 bg-primary py-3 rounded-lg items-center"
            >
              {isSubmitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-semibold">Send Enquiry</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
  
  
};

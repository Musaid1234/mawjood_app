import React, { useState, useEffect } from 'react';
import {
  View,
  Modal,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../common/Text';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { businessService } from '../../services/business.service';
import { serviceService, Service } from '../../services/service.service';
import { launchImageLibrary, ImagePickerResponse, MediaType } from 'react-native-image-picker';
import Toast from 'react-native-toast-message';

interface AddServiceModalProps {
  visible: boolean;
  onClose: () => void;
  editingService?: Service & { businessId?: string };
  businessId?: string;
}

const CURRENCIES = [
  { value: 'SAR', label: 'SAR - Saudi Riyal' },
  { value: 'USD', label: 'USD - US Dollar' },
  { value: 'EUR', label: 'EUR - Euro' },
  { value: 'GBP', label: 'GBP - British Pound' },
  { value: 'AED', label: 'AED - UAE Dirham' },
  { value: 'KWD', label: 'KWD - Kuwaiti Dinar' },
  { value: 'BHD', label: 'BHD - Bahraini Dinar' },
  { value: 'OMR', label: 'OMR - Omani Rial' },
  { value: 'QAR', label: 'QAR - Qatari Riyal' },
  { value: 'JOD', label: 'JOD - Jordanian Dinar' },
  { value: 'EGP', label: 'EGP - Egyptian Pound' },
  { value: 'TRY', label: 'TRY - Turkish Lira' },
  { value: 'INR', label: 'INR - Indian Rupee' },
];

const AddServiceModal: React.FC<AddServiceModalProps> = ({
  visible,
  onClose,
  editingService,
  businessId,
}) => {
  const queryClient = useQueryClient();
  const [selectedBusinessId, setSelectedBusinessId] = useState<string>(businessId || '');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    currency: 'SAR',
    youtubeUrl: '',
  });
  const [imageFile, setImageFile] = useState<{ uri: string; type: string; name: string } | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [businessDropdownOpen, setBusinessDropdownOpen] = useState(false);
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);

  // Load editing service data when modal opens
  useEffect(() => {
    if (editingService && visible) {
      setFormData({
        name: editingService.name || '',
        description: editingService.description || '',
        price: editingService.price?.toString() || '',
        currency: editingService.currency || 'SAR',
        youtubeUrl: editingService.youtubeUrl || '',
      });
      setImagePreview(editingService.image || null);
      setImageFile(null);
      setSelectedBusinessId(businessId || editingService.businessId || '');
    } else if (!editingService && visible) {
      // Reset form for new service
      setFormData({
        name: '',
        description: '',
        price: '',
        currency: 'SAR',
        youtubeUrl: '',
      });
      setImageFile(null);
      setImagePreview(null);
      setSelectedBusinessId(businessId || '');
    }
  }, [editingService, visible, businessId]);

  // Fetch user's businesses
  const { data: businesses, isLoading: loadingBusinesses } = useQuery({
    queryKey: ['my-businesses'],
    queryFn: () => businessService.getMyBusinesses(),
    enabled: visible && !editingService,
  });

  // Create service mutation
  const createMutation = useMutation({
    mutationFn: (data: { businessId: string; serviceData: any }) =>
      serviceService.createService(data.businessId, data.serviceData),
    onSuccess: () => {
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Service created successfully!',
      });
      queryClient.invalidateQueries({ queryKey: ['my-services'] });
      handleClose();
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.message || 'Failed to create service',
      });
    },
  });

  // Update service mutation
  const updateMutation = useMutation({
    mutationFn: (data: { serviceId: string; serviceData: any }) =>
      serviceService.updateService(data.serviceId, data.serviceData),
    onSuccess: () => {
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Service updated successfully!',
      });
      queryClient.invalidateQueries({ queryKey: ['my-services'] });
      handleClose();
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.message || 'Failed to update service',
      });
    },
  });

  const handleClose = () => {
    setSelectedBusinessId('');
    setFormData({
      name: '',
      description: '',
      price: '',
      currency: 'SAR',
      youtubeUrl: '',
    });
    setImageFile(null);
    setImagePreview(null);
    setBusinessDropdownOpen(false);
    setCurrencyDropdownOpen(false);
    onClose();
  };

  const handleImageChange = () => {
    const options = {
      mediaType: 'photo' as MediaType,
      quality: 0.8 as const,
      selectionLimit: 1,
    };

    launchImageLibrary(options, (response: ImagePickerResponse) => {
      if (response.didCancel || !response.assets || response.assets.length === 0) {
        return;
      }

      const asset = response.assets[0];
      if (asset.uri) {
        setImagePreview(asset.uri);
        setImageFile({
          uri: asset.uri,
          type: asset.type || 'image/jpeg',
          name: asset.fileName || 'service.jpg',
        });
      }
    });
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleSubmit = () => {
    if (!editingService && !selectedBusinessId) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please select a business',
      });
      return;
    }

    if (!formData.name || !formData.price) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Service name and price are required',
      });
      return;
    }

    const serviceData = {
      name: formData.name,
      description: formData.description || undefined,
      price: parseFloat(formData.price),
      currency: formData.currency,
      youtubeUrl: formData.youtubeUrl || undefined,
      image: imageFile || undefined,
    };

    if (editingService) {
      updateMutation.mutate({
        serviceId: editingService.id,
        serviceData,
      });
    } else {
      createMutation.mutate({
        businessId: selectedBusinessId,
        serviceData,
      });
    }
  };

  const isFormDisabled = !editingService && !selectedBusinessId;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const selectedBusiness = businesses?.find((b) => b.id === selectedBusinessId);
  const selectedCurrency = CURRENCIES.find((c) => c.value === formData.currency);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <SafeAreaView edges={['top']} className="flex-1 bg-black/50">
        <View className="flex-1 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[90%] flex-1">
            {/* Header */}
            <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200">
              <Text className="text-xl font-bold text-gray-900">
                {editingService ? 'Edit Service' : 'Add New Service'}
              </Text>
              <TouchableOpacity onPress={handleClose}>
                <Icon name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
              <View className="p-4 space-y-4">
                {/* Business Selection (only when creating) */}
                {!editingService && (
                  <View>
                    <Text className="text-sm font-medium text-gray-700 mb-2">
                      Select Business <Text className="text-red-500">*</Text>
                    </Text>
                    {loadingBusinesses ? (
                      <View className="items-center justify-center py-4">
                        <ActivityIndicator size="small" color="#1c4233" />
                      </View>
                    ) : (
                      <TouchableOpacity
                        onPress={() => setBusinessDropdownOpen(true)}
                        className="px-4 py-3 border border-gray-300 rounded-lg flex-row items-center justify-between bg-white"
                      >
                        <Text className={selectedBusiness ? 'text-gray-900' : 'text-gray-500'}>
                          {selectedBusiness ? selectedBusiness.name : 'Choose a business...'}
                        </Text>
                        <Icon name="chevron-down" size={20} color="#6b7280" />
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                {/* Service Name */}
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-2">
                    Service Name <Text className="text-red-500">*</Text>
                  </Text>
                  <TextInput
                    value={formData.name}
                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                    placeholder="e.g., Haircut, Oil Change"
                    placeholderTextColor="#9ca3af"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                    style={{ borderColor: '#d1d5db', color: '#111827' }}
                    editable={!isFormDisabled}
                  />
                </View>

                {/* Description */}
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-2">Description</Text>
                  <TextInput
                    value={formData.description}
                    onChangeText={(text) => setFormData({ ...formData, description: text })}
                    placeholder="Describe your service..."
                    placeholderTextColor="#9ca3af"
                    multiline
                    numberOfLines={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                    style={{ borderColor: '#d1d5db', color: '#111827', textAlignVertical: 'top' }}
                    editable={!isFormDisabled}
                  />
                </View>

                {/* Price and Currency */}
                <View className="flex-row gap-3">
                  <View className="flex-1">
                    <Text className="text-sm font-medium text-gray-700 mb-2">
                      Price <Text className="text-red-500">*</Text>
                    </Text>
                    <TextInput
                      value={formData.price}
                      onChangeText={(text) => setFormData({ ...formData, price: text.replace(/[^0-9.]/g, '') })}
                      placeholder="0.00"
                      placeholderTextColor="#9ca3af"
                      keyboardType="decimal-pad"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                      style={{ borderColor: '#d1d5db', color: '#111827' }}
                      editable={!isFormDisabled}
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-medium text-gray-700 mb-2">
                      Currency <Text className="text-red-500">*</Text>
                    </Text>
                    <TouchableOpacity
                      onPress={() => setCurrencyDropdownOpen(true)}
                      disabled={isFormDisabled}
                      className="px-4 py-3 border border-gray-300 rounded-lg flex-row items-center justify-between bg-white"
                      style={{ backgroundColor: isFormDisabled ? '#f3f4f6' : '#fff' }}
                    >
                      <Text className={selectedCurrency ? 'text-gray-900' : 'text-gray-500'}>
                        {selectedCurrency ? selectedCurrency.value : 'SAR'}
                      </Text>
                      <Icon name="chevron-down" size={20} color="#6b7280" />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* YouTube URL */}
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-2">YouTube Video URL</Text>
                  <TextInput
                    value={formData.youtubeUrl}
                    onChangeText={(text) => setFormData({ ...formData, youtubeUrl: text })}
                    placeholder="https://www.youtube.com/watch?v=..."
                    placeholderTextColor="#9ca3af"
                    keyboardType="url"
                    autoCapitalize="none"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                    style={{ borderColor: '#d1d5db', color: '#111827' }}
                    editable={!isFormDisabled}
                  />
                </View>

                {/* Image Upload */}
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-2">Service Image</Text>
                  {imagePreview ? (
                    <View className="relative">
                      <Image
                        source={{ uri: imagePreview }}
                        className="w-full h-48 rounded-lg"
                        resizeMode="cover"
                      />
                      <TouchableOpacity
                        onPress={removeImage}
                        className="absolute top-2 right-2 bg-red-500 rounded-full p-1"
                        disabled={isFormDisabled}
                      >
                        <Icon name="close" size={20} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={handleImageChange}
                      disabled={isFormDisabled}
                      className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg items-center justify-center bg-gray-50"
                      style={{ backgroundColor: isFormDisabled ? '#f3f4f6' : '#f9fafb' }}
                    >
                      <Icon name="upload" size={24} color="#9ca3af" />
                      <Text className="text-xs text-gray-500 mt-2">Click to upload image</Text>
                    </TouchableOpacity>
                  )}
                  <Text className="mt-1 text-xs text-gray-500">Maximum file size: 2 MB</Text>
                </View>

                {/* Helper Text */}
                {!selectedBusinessId && !editingService && (
                  <View className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <Text className="text-sm text-blue-800">
                      💡 Please select a business first to enable the form
                    </Text>
                  </View>
                )}
              </View>
            </ScrollView>

            {/* Footer Buttons */}
            <View className="px-4 py-4 border-t border-gray-200 bg-white">
              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={handleClose}
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg items-center"
                >
                  <Text className="text-gray-700 font-medium">Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSubmit}
                  disabled={isSubmitting || isFormDisabled}
                  className="flex-1 px-4 py-3 bg-[#1c4233] rounded-lg items-center flex-row justify-center"
                  style={{
                    backgroundColor: isSubmitting || isFormDisabled ? '#d1d5db' : '#1c4233',
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <ActivityIndicator color="#fff" size="small" />
                      <Text className="text-white font-semibold ml-2">
                        {editingService ? 'Updating...' : 'Creating...'}
                      </Text>
                    </>
                  ) : (
                    <Text className="text-white font-semibold">
                      {editingService ? 'Update Service' : 'Create Service'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </SafeAreaView>

      {/* Business Selection Modal */}
      <Modal
        visible={businessDropdownOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setBusinessDropdownOpen(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[60%]">
            <View className="p-4 border-b border-gray-200">
              <View className="flex-row items-center justify-between">
                <Text className="text-lg font-bold text-gray-900">Select Business</Text>
                <TouchableOpacity onPress={() => setBusinessDropdownOpen(false)}>
                  <Icon name="close" size={24} color="#6b7280" />
                </TouchableOpacity>
              </View>
            </View>
            <ScrollView>
              {businesses?.map((business) => (
                <TouchableOpacity
                  key={business.id}
                  onPress={() => {
                    setSelectedBusinessId(business.id);
                    setBusinessDropdownOpen(false);
                  }}
                  className="p-4 border-b border-gray-100"
                >
                  <Text className="text-gray-900">{business.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Currency Selection Modal */}
      <Modal
        visible={currencyDropdownOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setCurrencyDropdownOpen(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[60%]">
            <View className="p-4 border-b border-gray-200">
              <View className="flex-row items-center justify-between">
                <Text className="text-lg font-bold text-gray-900">Select Currency</Text>
                <TouchableOpacity onPress={() => setCurrencyDropdownOpen(false)}>
                  <Icon name="close" size={24} color="#6b7280" />
                </TouchableOpacity>
              </View>
            </View>
            <ScrollView>
              {CURRENCIES.map((currency) => (
                <TouchableOpacity
                  key={currency.value}
                  onPress={() => {
                    setFormData({ ...formData, currency: currency.value });
                    setCurrencyDropdownOpen(false);
                  }}
                  className={`p-4 border-b border-gray-100 ${
                    formData.currency === currency.value ? 'bg-[#1c4233]/10' : ''
                  }`}
                >
                  <Text className={formData.currency === currency.value ? 'font-semibold text-[#1c4233]' : 'text-gray-900'}>
                    {currency.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Modal>
  );
};

export default AddServiceModal;


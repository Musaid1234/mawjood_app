import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, ScrollView, Modal, TextInput, ActivityIndicator, Dimensions } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Enquiry, EnquiryStatus } from '../../services/enquiry.service';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface EnquiryUpdateModalProps {
  visible: boolean;
  enquiry: Enquiry | null;
  onClose: () => void;
  onUpdate: (status: EnquiryStatus, response?: string) => void;
  isUpdating?: boolean;
}

export const EnquiryUpdateModal: React.FC<EnquiryUpdateModalProps> = ({
  visible,
  enquiry,
  onClose,
  onUpdate,
  isUpdating = false,
}) => {
  const [selectedStatus, setSelectedStatus] = useState<EnquiryStatus>(EnquiryStatus.OPEN);
  const [response, setResponse] = useState('');

  useEffect(() => {
    if (enquiry) {
      setSelectedStatus(enquiry.status);
      setResponse(enquiry.response || '');
    }
  }, [enquiry]);

  const handleUpdate = () => {
    onUpdate(selectedStatus, response || undefined);
  };

  const statusOptions = [
    { value: EnquiryStatus.OPEN, label: 'Open', icon: 'alert-circle', color: '#1e40af' },
    { value: EnquiryStatus.IN_PROGRESS, label: 'In Progress', icon: 'clock-outline', color: '#92400e' },
    { value: EnquiryStatus.CLOSED, label: 'Closed', icon: 'check-circle', color: '#065f46' },
    { value: EnquiryStatus.REJECTED, label: 'Rejected', icon: 'close-circle', color: '#991b1b' },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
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
              <Text className="text-xl font-bold text-gray-900">Update Enquiry Status</Text>
              <Text className="text-sm text-gray-500 mt-1">
                Update the status and add a response. The user will be notified via email.
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              disabled={isUpdating}
              className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center"
            >
              <Icon name="close" size={24} color="#1a1a1a" />
            </TouchableOpacity>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 16 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Status Selection */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-3">Status</Text>
              {statusOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => setSelectedStatus(option.value)}
                  disabled={isUpdating}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: 12,
                    borderRadius: 8,
                    borderWidth: 2,
                    borderColor: selectedStatus === option.value ? '#1c4233' : '#e5e7eb',
                    backgroundColor: selectedStatus === option.value ? '#1c423320' : '#ffffff',
                    marginBottom: 8,
                  }}
                >
                  <Icon name={option.icon} size={20} color={option.color} />
                  <Text className="text-sm font-medium text-gray-900 ml-3 flex-1">
                    {option.label}
                  </Text>
                  {selectedStatus === option.value && (
                    <Icon name="check-circle" size={20} color="#1c4233" />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* Response */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Response (Optional)</Text>
              <TextInput
                value={response}
                onChangeText={setResponse}
                placeholder="Add a response to the enquiry. This will be sent to the user via email..."
                multiline
                editable={!isUpdating}
                style={{
                  borderWidth: 1,
                  borderRadius: 8,
                  padding: 12,
                  minHeight: 100,
                  borderColor: '#d1d5db',
                  backgroundColor: '#f9fafb',
                }}
                placeholderTextColor="#9ca3af"
                textAlignVertical="top"
              />
            </View>
          </ScrollView>

          {/* Footer Actions */}
          <View className="px-4 pb-6 pt-4 border-t border-gray-200 flex-row gap-3">
            <TouchableOpacity
              onPress={onClose}
              disabled={isUpdating}
              className="flex-1 border-2 border-gray-300 py-3 rounded-lg items-center"
            >
              <Text className="text-gray-700 font-semibold">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleUpdate}
              disabled={isUpdating}
              className="flex-1 bg-primary py-3 rounded-lg items-center"
            >
              {isUpdating ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-semibold">Update Status</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};


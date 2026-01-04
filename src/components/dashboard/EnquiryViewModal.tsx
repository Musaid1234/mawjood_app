import React from 'react';
import { View, TouchableOpacity, ScrollView, Modal, Dimensions } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Enquiry, EnquiryStatus } from '../../services/enquiry.service';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface EnquiryViewModalProps {
  visible: boolean;
  enquiry: Enquiry | null;
  onClose: () => void;
  onUpdate: () => void;
}

const statusConfig: Record<EnquiryStatus, { bg: string; text: string }> = {
  [EnquiryStatus.OPEN]: { bg: '#dbeafe', text: '#1e40af' },
  [EnquiryStatus.IN_PROGRESS]: { bg: '#fef3c7', text: '#92400e' },
  [EnquiryStatus.CLOSED]: { bg: '#d1fae5', text: '#065f46' },
  [EnquiryStatus.REJECTED]: { bg: '#fee2e2', text: '#991b1b' },
};

export const EnquiryViewModal: React.FC<EnquiryViewModalProps> = ({
  visible,
  enquiry,
  onClose,
  onUpdate,
}) => {
  if (!enquiry) return null;

  const status = statusConfig[enquiry.status];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()} ${hours}:${minutes}`;
  };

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
              <Text className="text-xl font-bold text-gray-900">Enquiry Details</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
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
            {/* Name */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Name</Text>
              <Text className="text-sm text-gray-900">{enquiry.name}</Text>
            </View>

            {/* Email */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Email</Text>
              <Text className="text-sm text-gray-900">{enquiry.email}</Text>
            </View>

            {/* Phone */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Phone</Text>
              <Text className="text-sm text-gray-900">{enquiry.phone}</Text>
            </View>

            {/* Status */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Status</Text>
              <View 
                className="px-3 py-1.5 rounded-full self-start"
                style={{ backgroundColor: status.bg }}
              >
                <Text className="text-xs font-semibold" style={{ color: status.text }}>
                  {enquiry.status.replace('_', ' ')}
                </Text>
              </View>
            </View>

            {/* Business */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Business</Text>
              <Text className="text-sm text-gray-900">{enquiry.business?.name || 'N/A'}</Text>
            </View>

            {/* Date */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Date</Text>
              <Text className="text-sm text-gray-900">{formatDate(enquiry.createdAt)}</Text>
            </View>

            {/* Message */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Message</Text>
              {enquiry.message ? (
                <Text className="text-sm text-gray-900 leading-5">{enquiry.message}</Text>
              ) : (
                <Text className="text-sm text-gray-400 italic">No message provided</Text>
              )}
            </View>

            {/* Response */}
            {enquiry.response && (
              <View className="mb-4">
                <Text className="text-sm font-medium text-gray-700 mb-2">Your Response</Text>
                <Text className="text-sm text-gray-900 leading-5">{enquiry.response}</Text>
                {enquiry.responseDate && (
                  <Text className="text-xs text-gray-500 mt-1">
                    Responded on {formatDate(enquiry.responseDate)}
                  </Text>
                )}
              </View>
            )}
          </ScrollView>

          {/* Footer Actions */}
          <View className="px-4 pb-6 pt-4 border-t border-gray-200 flex-row gap-3">
            <TouchableOpacity
              onPress={onClose}
              className="flex-1 border-2 border-gray-300 py-3 rounded-lg items-center"
            >
              <Text className="text-gray-700 font-semibold">Close</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onUpdate}
              className="flex-1 bg-primary py-3 rounded-lg items-center"
            >
              <Text className="text-white font-semibold">Update Status</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};


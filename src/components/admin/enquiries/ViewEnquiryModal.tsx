import React from 'react';
import { View, Modal, ScrollView, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Enquiry, EnquiryStatus } from '../../../services/enquiry.service';
import { format } from 'date-fns';

interface ViewEnquiryModalProps {
  visible: boolean;
  onClose: () => void;
  enquiry: Enquiry | null;
}

const statusConfig: Record<EnquiryStatus, { label: string; bgColor: string; textColor: string; icon: string }> = {
  [EnquiryStatus.OPEN]: {
    label: 'Open',
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-800',
    icon: 'alert-circle',
  },
  [EnquiryStatus.IN_PROGRESS]: {
    label: 'In Progress',
    bgColor: 'bg-yellow-100',
    textColor: 'text-yellow-800',
    icon: 'clock-outline',
  },
  [EnquiryStatus.CLOSED]: {
    label: 'Closed',
    bgColor: 'bg-green-100',
    textColor: 'text-green-800',
    icon: 'check-circle',
  },
  [EnquiryStatus.REJECTED]: {
    label: 'Rejected',
    bgColor: 'bg-red-100',
    textColor: 'text-red-800',
    icon: 'close-circle',
  },
};

export default function ViewEnquiryModal({ visible, onClose, enquiry }: ViewEnquiryModalProps) {
  if (!enquiry) return null;

  const status = statusConfig[enquiry.status] || statusConfig[EnquiryStatus.OPEN];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[90%]">
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <Text className="text-xl font-bold text-gray-900">Enquiry Details</Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
            <View className="space-y-4">
              {/* Status Badge */}
              <View className="flex-row items-center justify-between">
                <View className={`px-3 py-2 rounded-full flex-row items-center gap-2 ${status.bgColor}`}>
                  <Icon 
                    name={status.icon} 
                    size={18} 
                    color={
                      status.textColor === 'text-blue-800' ? '#1e40af' :
                      status.textColor === 'text-yellow-800' ? '#92400e' :
                      status.textColor === 'text-green-800' ? '#166534' :
                      status.textColor === 'text-red-800' ? '#991b1b' : '#6b7280'
                    } 
                  />
                  <Text className={`text-sm font-medium ${status.textColor}`}>
                    {status.label}
                  </Text>
                </View>
              </View>

              {/* Contact Information */}
              <View className="space-y-3">
                <View>
                  <Text className="text-sm font-medium text-gray-500 mb-1">Name</Text>
                  <Text className="text-base text-gray-900">{enquiry.name}</Text>
                </View>

                <View>
                  <Text className="text-sm font-medium text-gray-500 mb-1">Email</Text>
                  <Text className="text-base text-blue-600">{enquiry.email}</Text>
                </View>

                <View>
                  <Text className="text-sm font-medium text-gray-500 mb-1">Phone</Text>
                  <Text className="text-base text-blue-600">{enquiry.phone}</Text>
                </View>
              </View>

              {/* Business Information */}
              {enquiry.business && (
                <View className="p-3 bg-gray-50 rounded-lg">
                  <Text className="text-sm font-medium text-gray-500 mb-2">Business</Text>
                  <View className="flex-row items-center gap-2 mb-1">
                    <Icon name="store-outline" size={18} color="#1c4233" />
                    <Text className="text-base font-semibold text-gray-900">{enquiry.business.name}</Text>
                  </View>
                  {enquiry.business.category && (
                    <View className="ml-6">
                      <Text className="text-sm text-gray-600">
                        Category: {enquiry.business.category.name}
                      </Text>
                    </View>
                  )}
                  {enquiry.business.email && (
                    <View className="ml-6 mt-1">
                      <Text className="text-sm text-gray-600">
                        Email: {enquiry.business.email}
                      </Text>
                    </View>
                  )}
                  {enquiry.business.phone && (
                    <View className="ml-6 mt-1">
                      <Text className="text-sm text-gray-600">
                        Phone: {enquiry.business.phone}
                      </Text>
                    </View>
                  )}
                </View>
              )}

              {/* Message */}
              <View>
                <Text className="text-sm font-medium text-gray-500 mb-2">Message</Text>
                {enquiry.message ? (
                  <View className="p-3 bg-gray-50 rounded-lg">
                    <Text className="text-base text-gray-900 whitespace-pre-wrap">
                      {enquiry.message}
                    </Text>
                  </View>
                ) : (
                  <View className="p-3 bg-gray-50 rounded-lg">
                    <Text className="text-base text-gray-400 italic">No message provided</Text>
                  </View>
                )}
              </View>

              {/* Response */}
              {enquiry.response && (
                <View className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <View className="flex-row items-center gap-2 mb-2">
                    <Icon name="check-circle" size={18} color="#10b981" />
                    <Text className="text-sm font-medium text-green-900">
                      Response from Business
                    </Text>
                    {enquiry.responseDate && (
                      <Text className="text-xs text-green-700">
                        ({format(new Date(enquiry.responseDate), 'MMM dd, yyyy hh:mm a')})
                      </Text>
                    )}
                  </View>
                  <Text className="text-base text-gray-900 whitespace-pre-wrap">
                    {enquiry.response}
                  </Text>
                </View>
              )}

              {/* Timestamps */}
              <View className="pt-3 border-t border-gray-200">
                <View className="flex-row justify-between mb-2">
                  <Text className="text-xs text-gray-500">Created</Text>
                  <Text className="text-xs text-gray-900">
                    {format(new Date(enquiry.createdAt), 'MMM dd, yyyy hh:mm a')}
                  </Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-xs text-gray-500">Last Updated</Text>
                  <Text className="text-xs text-gray-900">
                    {format(new Date(enquiry.updatedAt), 'MMM dd, yyyy hh:mm a')}
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}


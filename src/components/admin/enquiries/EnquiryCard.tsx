import React, { useState } from 'react';
import { View, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Enquiry, EnquiryStatus } from '../../../services/enquiry.service';
import { format } from 'date-fns';

interface EnquiryCardProps {
  enquiry: Enquiry;
  onView: (enquiry: Enquiry) => void;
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

export default function EnquiryCard({ enquiry, onView }: EnquiryCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const status = statusConfig[enquiry.status] || statusConfig[EnquiryStatus.OPEN];

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-3">
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-1">
          <Text className="text-lg font-bold text-gray-900 mb-1">{enquiry.name}</Text>
          <View className="flex-row items-center gap-2 mb-1">
            <Icon name="email-outline" size={14} color="#6b7280" />
            <Text className="text-sm text-gray-600">{enquiry.email}</Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Icon name="phone-outline" size={14} color="#6b7280" />
            <Text className="text-sm text-gray-600">{enquiry.phone}</Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => setShowMenu(!showMenu)}
          className="p-2"
        >
          <Icon name="dots-vertical" size={20} color="#6b7280" />
        </TouchableOpacity>
      </View>

      {enquiry.business && (
        <View className="mb-3 p-2 bg-gray-50 rounded-lg">
          <View className="flex-row items-center gap-2 mb-1">
            <Icon name="store-outline" size={16} color="#1c4233" />
            <Text className="font-semibold text-gray-900">{enquiry.business.name}</Text>
          </View>
          {enquiry.business.category && (
            <Text className="text-xs text-gray-600 ml-6">{enquiry.business.category.name}</Text>
          )}
        </View>
      )}

      {enquiry.message && (
        <View className="mb-3">
          <Text className="text-sm text-gray-700" numberOfLines={2}>
            {enquiry.message}
          </Text>
        </View>
      )}

      <View className="flex-row items-center justify-between">
        <View className={`px-3 py-1 rounded-full flex-row items-center gap-1 ${status.bgColor}`}>
          <Icon 
            name={status.icon} 
            size={14} 
            color={
              status.textColor === 'text-blue-800' ? '#1e40af' :
              status.textColor === 'text-yellow-800' ? '#92400e' :
              status.textColor === 'text-green-800' ? '#166534' :
              status.textColor === 'text-red-800' ? '#991b1b' : '#6b7280'
            } 
          />
          <Text className={`text-xs font-medium ${status.textColor}`}>
            {status.label}
          </Text>
        </View>
        <View className="flex-row items-center gap-1">
          <Icon name="calendar-outline" size={12} color="#9ca3af" />
          <Text className="text-xs text-gray-500">
            {format(new Date(enquiry.createdAt), 'MMM dd, yyyy')}
          </Text>
        </View>
      </View>

      {showMenu && (
        <View className="mt-3 pt-3 border-t border-gray-200">
          <TouchableOpacity
            onPress={() => {
              onView(enquiry);
              setShowMenu(false);
            }}
            className="flex-row items-center gap-2 py-2"
          >
            <Icon name="eye-outline" size={18} color="#1c4233" />
            <Text className="text-sm text-gray-700">View Details</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}


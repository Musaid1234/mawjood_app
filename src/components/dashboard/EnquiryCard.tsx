import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Text, Card } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Enquiry, EnquiryStatus } from '../../services/enquiry.service';

interface EnquiryCardProps {
  enquiry: Enquiry;
  onView: (enquiry: Enquiry) => void;
  onUpdate: (enquiry: Enquiry) => void;
}

const statusConfig: Record<EnquiryStatus, { bg: string; text: string; icon: string }> = {
  [EnquiryStatus.OPEN]: { bg: '#dbeafe', text: '#1e40af', icon: 'alert-circle' },
  [EnquiryStatus.IN_PROGRESS]: { bg: '#fef3c7', text: '#92400e', icon: 'clock-outline' },
  [EnquiryStatus.CLOSED]: { bg: '#d1fae5', text: '#065f46', icon: 'check-circle' },
  [EnquiryStatus.REJECTED]: { bg: '#fee2e2', text: '#991b1b', icon: 'close-circle' },
};

export const EnquiryCard: React.FC<EnquiryCardProps> = ({
  enquiry,
  onView,
  onUpdate,
}) => {
  const status = statusConfig[enquiry.status];
  const initials = enquiry.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  };

  // Get avatar color based on name
  const getAvatarColor = (name: string) => {
    const colors = ['#3b82f6', '#f97316', '#10b981', '#8b5cf6', '#ef4444', '#06b6d4'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  const avatarColor = getAvatarColor(enquiry.name);

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onView(enquiry)}
    >
      <Card className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm mb-4">
        <View className="p-4">
        {/* Header: Avatar, Name, Organization, Status */}
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-row items-start flex-1">
            {/* Avatar */}
            <View 
              className="w-12 h-12 rounded-full items-center justify-center mr-3"
              style={{ backgroundColor: `${avatarColor}20` }}
            >
              <Text className="text-sm font-semibold" style={{ color: avatarColor }}>
                {initials}
              </Text>
            </View>

            {/* Name and Organization */}
            <View className="flex-1">
              <Text className="text-base font-bold text-gray-900" numberOfLines={1}>
                {enquiry.name}
              </Text>
              {enquiry.business?.name && (
                <Text className="text-sm text-gray-600 mt-0.5" numberOfLines={1}>
                  {enquiry.business.name}
                </Text>
              )}
            </View>
          </View>

          {/* Status Badge */}
          <View 
            className="px-2.5 py-1 rounded-full flex-row items-center"
            style={{ backgroundColor: status.bg }}
          >
            <Icon name={status.icon} size={12} color={status.text} />
            <Text 
              className="text-xs font-semibold ml-1"
              style={{ color: status.text }}
            >
              {enquiry.status.replace('_', ' ')}
            </Text>
          </View>
        </View>

        {/* Message */}
        <View className="mb-3">
          {enquiry.message ? (
            <Text className="text-sm text-gray-700 leading-5" numberOfLines={2}>
              {enquiry.message}
            </Text>
          ) : (
            <Text className="text-sm text-gray-400 italic">
              No message provided
            </Text>
          )}
        </View>

        {/* Contact Info */}
        <View className="flex-row items-center gap-4 mb-3">
          <View className="flex-row items-center flex-1">
            <Icon name="email-outline" size={14} color="#6b7280" />
            <Text className="text-xs text-gray-600 ml-1 flex-1" numberOfLines={1}>
              {enquiry.email}
            </Text>
          </View>
          <View className="flex-row items-center flex-1">
            <Icon name="phone-outline" size={14} color="#6b7280" />
            <Text className="text-xs text-gray-600 ml-1 flex-1" numberOfLines={1}>
              {enquiry.phone}
            </Text>
          </View>
        </View>

        {/* Date */}
        <View className="flex-row items-center mb-3">
          <Icon name="calendar-outline" size={14} color="#6b7280" />
          <Text className="text-xs text-gray-500 ml-1">
            {formatDate(enquiry.createdAt)}
          </Text>
        </View>

        {/* Action Button */}
        <TouchableOpacity
          onPress={() => onUpdate(enquiry)}
          className="flex-row items-center justify-center bg-blue-50 border border-blue-200 px-4 py-2.5 rounded-lg mt-2"
        >
          <Icon name="pencil" size={16} color="#2563eb" />
          <Text className="text-blue-600 font-semibold text-sm ml-1.5">
            Update Status
          </Text>
        </TouchableOpacity>
      </View>
    </Card>
    </TouchableOpacity>
  );
};


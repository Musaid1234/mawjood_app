import React from 'react';
import { View, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { formatDistanceToNow } from 'date-fns';

// Safe date formatting function
const formatDateSafely = (dateString: string | null | undefined): string => {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return 'N/A';
    }
    return formatDistanceToNow(date, { addSuffix: true });
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'N/A';
  }
};

interface PendingApprovalsListProps {
  approvals: Array<{
    id: string;
    name: string;
    slug: string;
    status: string;
    createdAt: string;
    user: {
      firstName: string;
      lastName: string;
      email: string;
    };
    category: {
      name: string;
    };
    city: {
      name: string;
    };
  }>;
}

export default function PendingApprovalsList({ approvals }: PendingApprovalsListProps) {
  if (approvals.length === 0) {
    return (
      <View className="bg-white rounded-lg border border-gray-200 p-4">
        <View className="flex-row items-center gap-2 mb-4">
          <Icon name="clock-outline" size={20} color="#f59e0b" />
          <Text className="text-lg font-bold text-gray-900">Pending Approvals</Text>
        </View>
        <View className="py-8">
          <Text className="text-center text-gray-500">No pending approvals</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4">
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center gap-2">
          <Icon name="clock-outline" size={20} color="#f59e0b" />
          <Text className="text-lg font-bold text-gray-900">Pending Approvals</Text>
        </View>
      </View>
      <View>
        {approvals.map((approval, idx) => (
          <View
            key={approval.id}
            className={`flex-row items-start justify-between p-4 rounded-lg border border-gray-200 bg-gray-50 ${idx < approvals.length - 1 ? 'mb-3' : ''}`}
          >
            <View className="flex-1">
              <Text className="font-semibold text-gray-900">{approval.name}</Text>
              <Text className="text-sm text-gray-600 mt-1">
                📍 {approval.city.name} • 📂 {approval.category.name}
              </Text>
              <Text className="text-xs text-gray-500 mt-1">
                👤 {approval.user.firstName} {approval.user.lastName}
              </Text>
            </View>
            <View className="bg-amber-50 px-2 py-1 rounded-md">
              <Text className="text-xs text-amber-600 font-medium">
                {formatDateSafely(approval.createdAt)}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}


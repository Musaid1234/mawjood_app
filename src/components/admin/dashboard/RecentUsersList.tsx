import React from 'react';
import { View, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { formatDistanceToNow } from 'date-fns';

interface RecentUsersListProps {
  users: Array<{
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    role: string;
    status: string;
    createdAt: string;
  }>;
}

const capitalizeFirstLetter = (str: string | null | undefined): string => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const getRoleBadgeColor = (role: string) => {
  switch (role) {
    case 'ADMIN':
      return 'bg-purple-100';
    case 'BUSINESS_OWNER':
      return 'bg-blue-100';
    default:
      return 'bg-gray-100';
  }
};

const getRoleTextColor = (role: string) => {
  switch (role) {
    case 'ADMIN':
      return 'text-purple-800';
    case 'BUSINESS_OWNER':
      return 'text-blue-800';
    default:
      return 'text-gray-800';
  }
};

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

export default function RecentUsersList({ users }: RecentUsersListProps) {
  // Safety check for users array
  if (!users || !Array.isArray(users) || users.length === 0) {
    return (
      <View className="bg-white rounded-lg border border-gray-200 p-4">
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center gap-2">
            <Icon name="account-group" size={20} color="#1c4233" />
            <Text className="text-lg font-bold text-gray-900">Recent Users</Text>
          </View>
        </View>
        <View className="py-8">
          <Text className="text-center text-gray-500">No recent users</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4">
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center gap-2">
          <Icon name="account-group" size={20} color="#1c4233" />
          <Text className="text-lg font-bold text-gray-900">Recent Users</Text>
        </View>
      </View>
      <View>
        {users.map((user, idx) => (
          <View
            key={user.id}
            className={`flex-row items-start justify-between p-4 rounded-lg border border-gray-200 bg-gray-50 ${idx < users.length - 1 ? 'mb-3' : ''}`}
          >
            <View className="flex-1">
              <View className="flex-row items-center gap-2 flex-wrap mb-1">
                <Text className="font-semibold text-gray-900">
                  {capitalizeFirstLetter(user.firstName)} {capitalizeFirstLetter(user.lastName)}
                </Text>
                <View className={`${getRoleBadgeColor(user.role)} px-2 py-1 rounded-full`}>
                  <Text className={`text-xs font-medium ${getRoleTextColor(user.role)}`}>
                    {user.role.replace('_', ' ')}
                  </Text>
                </View>
              </View>
              <Text className="text-sm text-gray-600">✉️ {user.email}</Text>
              <Text className="text-xs text-gray-500 mt-1">📱 {user.phone}</Text>
            </View>
            <View className="bg-green-50 px-2 py-1 rounded-md">
              <Text className="text-xs text-[#1c4233] font-medium">
                {formatDateSafely(user.createdAt)}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}


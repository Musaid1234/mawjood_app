import React, { useState } from 'react';
import { View, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { format } from 'date-fns';
import { User } from '../../../services/admin.service';

interface UserCardProps {
  user: User;
  onEdit: (userId: string) => void;
  onUpdateRole: (userId: string, role: string) => void;
  onUpdateStatus: (userId: string, status: string) => void;
  onDelete: (userId: string) => void;
}

const getRoleColor = (role: string) => {
  switch (role) {
    case 'ADMIN':
      return '#9333ea';
    case 'BUSINESS_OWNER':
      return '#2563eb';
    default:
      return '#6b7280';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'ACTIVE':
      return '#10b981';
    case 'INACTIVE':
      return '#6b7280';
    case 'SUSPENDED':
      return '#ef4444';
    default:
      return '#6b7280';
  }
};

export default function UserCard({
  user,
  onEdit,
  onUpdateRole,
  onUpdateStatus,
  onDelete,
}: UserCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-3">
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <View className="flex-row items-center gap-2 mb-2">
            <Text className="font-semibold text-gray-900 text-base">
              {user.firstName} {user.lastName}
            </Text>
          </View>

          <View className="flex-row items-center gap-2 mb-1">
            <Icon name="email-outline" size={16} color="#6b7280" />
            <Text className="text-sm text-gray-600">
              {user.email || 'Not provided'}
            </Text>
          </View>

          <View className="flex-row items-center gap-2 mb-1">
            <Icon name="phone-outline" size={16} color="#6b7280" />
            <Text className="text-sm text-gray-600">
              {user.phone || 'Not provided'}
            </Text>
          </View>

          <View className="flex-row items-center gap-3 mt-2 flex-wrap">
            <View className="flex-row items-center gap-1">
              <View
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: getRoleColor(user.role) }}
              />
              <Text className="text-xs font-medium text-gray-700 capitalize">
                {user.role.replace('_', ' ').toLowerCase()}
              </Text>
            </View>

            <View className="flex-row items-center gap-1">
              <View
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: getStatusColor(user.status) }}
              />
              <Text className="text-xs font-medium text-gray-700 capitalize">
                {user.status.toLowerCase()}
              </Text>
            </View>

            {user._count?.businesses !== undefined && (
              <View className="flex-row items-center gap-1">
                <Icon name="store-outline" size={14} color="#6b7280" />
                <Text className="text-xs text-gray-600">
                  {user._count.businesses} businesses
                </Text>
              </View>
            )}
          </View>

          <View className="flex-row items-center gap-1 mt-2">
            <Icon name="calendar-outline" size={14} color="#9ca3af" />
            <Text className="text-xs text-gray-500">
              {format(new Date(user.createdAt), 'MMM dd, yyyy')}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => setShowMenu(!showMenu)}
          className="p-2"
        >
          <Icon name="dots-vertical" size={20} color="#6b7280" />
        </TouchableOpacity>
      </View>

      {showMenu && (
        <View className="mt-3 pt-3 border-t border-gray-200">
          <TouchableOpacity
            onPress={() => {
              onEdit(user.id);
              setShowMenu(false);
            }}
            className="flex-row items-center gap-2 py-2"
          >
            <Icon name="pencil-outline" size={18} color="#1c4233" />
            <Text className="text-sm text-gray-700">Edit User</Text>
          </TouchableOpacity>

          <View className="border-t border-gray-100 my-2" />

          <Text className="text-xs font-medium text-gray-500 mb-2">Update Role</Text>
          <TouchableOpacity
            onPress={() => {
              onUpdateRole(user.id, 'BUSINESS_OWNER');
              setShowMenu(false);
            }}
            className="flex-row items-center gap-2 py-1"
          >
            <Text className="text-sm text-gray-700">Set as Business Owner</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              onUpdateRole(user.id, 'ADMIN');
              setShowMenu(false);
            }}
            className="flex-row items-center gap-2 py-1"
          >
            <Text className="text-sm text-gray-700">Set as Admin</Text>
          </TouchableOpacity>

          <View className="border-t border-gray-100 my-2" />

          <Text className="text-xs font-medium text-gray-500 mb-2">Update Status</Text>
          <TouchableOpacity
            onPress={() => {
              onUpdateStatus(user.id, 'ACTIVE');
              setShowMenu(false);
            }}
            className="flex-row items-center gap-2 py-1"
          >
            <Text className="text-sm text-gray-700">Set Active</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              onUpdateStatus(user.id, 'INACTIVE');
              setShowMenu(false);
            }}
            className="flex-row items-center gap-2 py-1"
          >
            <Text className="text-sm text-gray-700">Set Inactive</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              onUpdateStatus(user.id, 'SUSPENDED');
              setShowMenu(false);
            }}
            className="flex-row items-center gap-2 py-1"
          >
            <Text className="text-sm text-gray-700">Suspend User</Text>
          </TouchableOpacity>

          <View className="border-t border-gray-100 my-2" />

          <TouchableOpacity
            onPress={() => {
              onDelete(user.id);
              setShowMenu(false);
            }}
            className="flex-row items-center gap-2 py-2"
          >
            <Icon name="delete-outline" size={18} color="#ef4444" />
            <Text className="text-sm text-red-600">Delete User</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}


import React, { useState } from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { format } from 'date-fns';
import { Business } from '../../../services/admin.service';

interface BusinessCardProps {
  business: Business;
  onApprove: (businessId: string) => void;
  onReject: (businessId: string) => void;
  onSuspend: (businessId: string) => void;
  onToggleVerified: (businessId: string, isVerified: boolean) => void;
  currentTab: string;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'APPROVED':
      return '#10b981';
    case 'PENDING':
      return '#f59e0b';
    case 'REJECTED':
      return '#ef4444';
    case 'SUSPENDED':
      return '#f97316';
    default:
      return '#6b7280';
  }
};

export default function BusinessCard({
  business,
  onApprove,
  onReject,
  onSuspend,
  onToggleVerified,
  currentTab,
}: BusinessCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  const description = business.description
    ? business.description.replace(/<[^>]+>/g, '').substring(0, 100)
    : '';

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-3">
      <View className="flex-row items-start gap-3">
        {/* Logo */}
        {business.logo ? (
          <Image
            source={{ uri: business.logo }}
            className="w-16 h-16 rounded-lg"
            resizeMode="cover"
          />
        ) : (
          <View className="w-16 h-16 rounded-lg bg-gray-200 items-center justify-center">
            <Icon name="store" size={24} color="#9ca3af" />
          </View>
        )}

        <View className="flex-1">
          {/* Name and Verified Badge */}
          <View className="flex-row items-center gap-2 mb-1">
            <Text className="font-semibold text-gray-900 text-base flex-1">
              {business.name}
            </Text>
            {business.isVerified && (
              <Icon name="check-circle" size={18} color="#10b981" />
            )}
          </View>

          {/* Description */}
          {description && (
            <Text className="text-xs text-gray-600 mb-2" numberOfLines={2}>
              {description}...
            </Text>
          )}

          {/* Owner */}
          <View className="flex-row items-center gap-2 mb-1">
            <Icon name="account-outline" size={14} color="#6b7280" />
            <Text className="text-xs text-gray-600">
              {business.user.firstName} {business.user.lastName}
            </Text>
          </View>

          {/* Category */}
          <View className="flex-row items-center gap-2 mb-1">
            <Icon name="tag-outline" size={14} color="#6b7280" />
            <Text className="text-xs text-gray-600">
              {business.category?.name || 'N/A'}
            </Text>
          </View>

          {/* Location */}
          <View className="flex-row items-center gap-2 mb-2">
            <Icon name="map-marker-outline" size={14} color="#6b7280" />
            <Text className="text-xs text-gray-600">
              {business.city?.name || 'N/A'}
              {business.city?.region && `, ${business.city.region.name}`}
            </Text>
          </View>

          {/* Status and Date */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-1">
              <View
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: getStatusColor(business.status) }}
              />
              <Text className="text-xs font-medium text-gray-700 capitalize">
                {business.status.toLowerCase()}
              </Text>
            </View>

            <View className="flex-row items-center gap-1">
              <Icon name="calendar-outline" size={12} color="#9ca3af" />
              <Text className="text-xs text-gray-500">
                {format(new Date(business.createdAt), 'MMM dd, yyyy')}
              </Text>
            </View>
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
          {business.status === 'PENDING' && (
            <>
              <TouchableOpacity
                onPress={() => {
                  onApprove(business.id);
                  setShowMenu(false);
                }}
                className="flex-row items-center gap-2 py-2"
              >
                <Icon name="check-circle-outline" size={18} color="#10b981" />
                <Text className="text-sm text-gray-700">Approve Business</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  onReject(business.id);
                  setShowMenu(false);
                }}
                className="flex-row items-center gap-2 py-2"
              >
                <Icon name="close-circle-outline" size={18} color="#ef4444" />
                <Text className="text-sm text-gray-700">Reject Business</Text>
              </TouchableOpacity>
              <View className="border-t border-gray-100 my-2" />
            </>
          )}

          {business.status === 'APPROVED' && (
            <>
              <TouchableOpacity
                onPress={() => {
                  onToggleVerified(business.id, !business.isVerified);
                  setShowMenu(false);
                }}
                className="flex-row items-center gap-2 py-2"
              >
                <Icon
                  name={business.isVerified ? 'star-outline' : 'star'}
                  size={18}
                  color={business.isVerified ? '#f59e0b' : '#10b981'}
                />
                <Text className="text-sm text-gray-700">
                  {business.isVerified ? 'Remove Verified Tag' : 'Set as Verified'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  onSuspend(business.id);
                  setShowMenu(false);
                }}
                className="flex-row items-center gap-2 py-2"
              >
                <Icon name="pause-circle-outline" size={18} color="#f97316" />
                <Text className="text-sm text-gray-700">Suspend Business</Text>
              </TouchableOpacity>
              <View className="border-t border-gray-100 my-2" />
            </>
          )}

          {business.status === 'SUSPENDED' && (
            <>
              <TouchableOpacity
                onPress={() => {
                  onApprove(business.id);
                  setShowMenu(false);
                }}
                className="flex-row items-center gap-2 py-2"
              >
                <Icon name="check-circle-outline" size={18} color="#10b981" />
                <Text className="text-sm text-gray-700">Approve Business</Text>
              </TouchableOpacity>
              <View className="border-t border-gray-100 my-2" />
            </>
          )}

          {business.status === 'REJECTED' && (
            <>
              <TouchableOpacity
                onPress={() => {
                  onApprove(business.id);
                  setShowMenu(false);
                }}
                className="flex-row items-center gap-2 py-2"
              >
                <Icon name="check-circle-outline" size={18} color="#10b981" />
                <Text className="text-sm text-gray-700">Re-approve Business</Text>
              </TouchableOpacity>
              <View className="border-t border-gray-100 my-2" />
            </>
          )}
        </View>
      )}
    </View>
  );
}


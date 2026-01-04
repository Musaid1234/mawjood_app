import React from 'react';
import { View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { BusinessSubscription } from '../../../services/admin.service';
import { format } from 'date-fns';

interface SubscriptionCardProps {
  subscription: BusinessSubscription;
}

const parseDecimal = (value: string | number | undefined | null): number => {
  if (value === undefined || value === null) return 0;
  if (typeof value === 'number') return value;
  const parsed = parseFloat(value);
  return isNaN(parsed) ? 0 : parsed;
};

export default function SubscriptionCard({ subscription }: SubscriptionCardProps) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return { color: '#10b981', bg: '#10b98120', icon: 'check-circle' };
      case 'PENDING':
        return { color: '#f59e0b', bg: '#f59e0b20', icon: 'clock-outline' };
      case 'CANCELLED':
        return { color: '#ef4444', bg: '#ef444420', icon: 'close-circle' };
      case 'EXPIRED':
        return { color: '#6b7280', bg: '#6b728020', icon: 'calendar-remove' };
      case 'FAILED':
        return { color: '#ef4444', bg: '#ef444420', icon: 'alert-circle' };
      default:
        return { color: '#6b7280', bg: '#6b728020', icon: 'help-circle' };
    }
  };

  const statusConfig = getStatusConfig(subscription.status);
  const amount = subscription.totalAmount
    ? parseDecimal(subscription.totalAmount)
    : subscription.plan
      ? parseDecimal(subscription.plan.price)
      : 0;
  const currency = subscription.plan?.currency || 'SAR';

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-3">
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-1">
          <View className="flex-row items-center gap-2 mb-1">
            <Icon name="store" size={16} color="#6b7280" />
            <Text className="font-semibold text-gray-900 text-base" numberOfLines={1}>
              {subscription.business?.name || 'Unknown Business'}
            </Text>
          </View>
          {subscription.business?.user && (
            <View className="flex-row items-center gap-2 mb-1">
              <Icon name="account" size={14} color="#9ca3af" />
              <Text className="text-sm text-gray-600">
                {subscription.business.user.firstName} {subscription.business.user.lastName}
              </Text>
            </View>
          )}
          <View className="flex-row items-center gap-2">
            <Icon name="credit-card" size={14} color="#9ca3af" />
            <Text className="text-sm text-gray-600">
              {subscription.plan?.name || 'Unknown Plan'}
            </Text>
            {subscription.plan?.isSponsorPlan && (
              <View className="bg-amber-100 px-2 py-0.5 rounded">
                <Text className="text-xs text-amber-700 font-medium">Sponsor</Text>
              </View>
            )}
          </View>
        </View>
        <View
          className="px-2 py-1 rounded flex-row items-center gap-1"
          style={{ backgroundColor: statusConfig.bg }}
        >
          <Icon name={statusConfig.icon} size={12} color={statusConfig.color} />
          <Text className="text-xs font-medium" style={{ color: statusConfig.color }}>
            {subscription.status}
          </Text>
        </View>
      </View>

      <View className="border-t border-gray-100 pt-3 mt-2">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-sm text-gray-600">Amount</Text>
          <Text className="text-lg font-bold text-gray-900">
            {currency} {amount.toFixed(2)}
          </Text>
        </View>
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-sm text-gray-600">Start Date</Text>
          <View className="flex-row items-center gap-1">
            <Icon name="calendar-start" size={14} color="#9ca3af" />
            <Text className="text-sm text-gray-600">
              {format(new Date(subscription.startedAt), 'MMM dd, yyyy')}
            </Text>
          </View>
        </View>
        <View className="flex-row items-center justify-between">
          <Text className="text-sm text-gray-600">End Date</Text>
          <View className="flex-row items-center gap-1">
            <Icon name="calendar-end" size={14} color="#9ca3af" />
            <Text className="text-sm text-gray-600">
              {format(new Date(subscription.endsAt), 'MMM dd, yyyy')}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}


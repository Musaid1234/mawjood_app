import React from 'react';
import { View } from 'react-native';
import { Text, Card } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { BusinessSubscription } from '../../services/subscription.service';

interface SubscriptionCardProps {
  subscription: BusinessSubscription;
  currency: string;
}

const statusConfig: Record<string, { bg: string; text: string; icon: string }> = {
  ACTIVE: { bg: '#d1fae5', text: '#065f46', icon: 'check-circle' },
  PENDING: { bg: '#fef3c7', text: '#92400e', icon: 'clock-outline' },
  CANCELLED: { bg: '#fee2e2', text: '#991b1b', icon: 'close-circle' },
  EXPIRED: { bg: '#f3f4f6', text: '#374151', icon: 'close-circle' },
  FAILED: { bg: '#fee2e2', text: '#991b1b', icon: 'alert-circle' },
};

export const SubscriptionCard: React.FC<SubscriptionCardProps> = ({
  subscription,
  currency,
}) => {
  const status = statusConfig[subscription.status] || statusConfig.PENDING;
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  };

  const parseDecimal = (value: string | number | undefined | null): number => {
    if (value === undefined || value === null) return 0;
    if (typeof value === 'number') return value;
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  };

  return (
    <Card className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm mb-4">
      <View className="p-4">
        {/* Header: Plan Name and Status */}
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-1 pr-2">
            <Text className="text-base font-bold text-gray-900" numberOfLines={1}>
              {subscription.plan?.name || 'Unknown Plan'}
            </Text>
          </View>
          <View 
            className="px-2.5 py-1 rounded-full flex-row items-center"
            style={{ backgroundColor: status.bg }}
          >
            <Icon name={status.icon} size={12} color={status.text} />
            <Text 
              className="text-xs font-semibold ml-1"
              style={{ color: status.text }}
            >
              {subscription.status}
            </Text>
          </View>
        </View>

        {/* Business Name */}
        <View className="flex-row items-center mb-3">
          <Icon name="store-outline" size={14} color="#6b7280" />
          <Text className="text-sm text-gray-600 ml-1.5" numberOfLines={1}>
            {subscription.business?.name || 'Unknown Business'}
          </Text>
        </View>

        {/* Dates - Only show for ACTIVE subscriptions */}
        {subscription.status === 'ACTIVE' && (
          <View className="mb-3">
            <View className="flex-row items-center mb-1">
              <Icon name="calendar-start" size={14} color="#6b7280" />
              <Text className="text-xs text-gray-600 ml-1.5">
                Start: {formatDate(subscription.startedAt)} at {formatTime(subscription.startedAt)}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Icon name="calendar-end" size={14} color="#6b7280" />
              <Text className="text-xs text-gray-600 ml-1.5">
                End: {formatDate(subscription.endsAt)} at {formatTime(subscription.endsAt)}
              </Text>
            </View>
          </View>
        )}

        {/* Amount */}
        {subscription.totalAmount && (
          <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
            <View className="flex-row items-center">
              <Icon name="receipt" size={14} color="#6b7280" />
              <Text className="text-xs text-gray-500 ml-1.5">Amount</Text>
            </View>
            <Text className="text-sm font-semibold text-gray-900">
              {currency} {parseDecimal(subscription.totalAmount).toFixed(2)}
            </Text>
          </View>
        )}
      </View>
    </Card>
  );
};


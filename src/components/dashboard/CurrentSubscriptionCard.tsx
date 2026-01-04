import React from 'react';
import { View } from 'react-native';
import { Text, Card } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { BusinessSubscription, SubscriptionPlan } from '../../services/subscription.service';
import { Business } from '../../services/business.service';

interface CurrentSubscriptionCardProps {
  business: Business;
  subscription: BusinessSubscription;
  plan?: SubscriptionPlan;
  isPending?: boolean;
}

export const CurrentSubscriptionCard: React.FC<CurrentSubscriptionCardProps> = ({
  business,
  subscription,
  plan,
  isPending = false,
}) => {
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

  const statusConfig = isPending
    ? { bg: '#fef3c7', text: '#92400e', label: 'Pending Payment' }
    : { bg: '#d1fae5', text: '#065f46', label: 'Active' };

  return (
    <Card 
      className={`rounded-2xl border overflow-hidden mb-4 ${
        isPending ? 'border-yellow-200' : 'border-gray-200'
      }`}
    >
      <View className="p-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center flex-1">
            <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center mr-3">
              <Icon name="store-outline" size={20} color="#1c4233" />
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-gray-900" numberOfLines={1}>
                {business.name}
              </Text>
              <Text className="text-sm text-gray-600 mt-0.5">
                {plan?.name || 'Unknown Plan'} •{' '}
                {isPending 
                  ? 'Payment pending'
                  : `Active until ${formatDate(subscription.endsAt)} at ${formatTime(subscription.endsAt)}`
                }
              </Text>
            </View>
          </View>
          <View 
            className="px-3 py-1 rounded-full"
            style={{ backgroundColor: statusConfig.bg }}
          >
            <Text 
              className="text-xs font-medium"
              style={{ color: statusConfig.text }}
            >
              {statusConfig.label}
            </Text>
          </View>
        </View>
      </View>
    </Card>
  );
};


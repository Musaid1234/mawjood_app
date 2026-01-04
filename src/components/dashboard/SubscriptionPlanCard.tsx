import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Text, Card } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { SubscriptionPlan, parseDecimal } from '../../services/subscription.service';

interface SubscriptionPlanCardProps {
  plan: SubscriptionPlan;
  currency: string;
  onSubscribe: (plan: SubscriptionPlan) => void;
  disabled?: boolean;
}

const formatBillingFrequency = (intervalCount: number, interval: string) => {
  if (intervalCount === 1) {
    switch (interval) {
      case 'DAY':
        return 'Daily';
      case 'WEEK':
        return 'Weekly';
      case 'MONTH':
        return 'Monthly';
      case 'YEAR':
        return 'Yearly';
      default:
        return `Per ${interval.toLowerCase()}`;
    }
  }
  const intervalLabel = interval.toLowerCase();
  return `Every ${intervalCount} ${intervalLabel}${intervalCount > 1 ? 's' : ''}`;
};

export const SubscriptionPlanCard: React.FC<SubscriptionPlanCardProps> = ({
  plan,
  currency,
  onSubscribe,
  disabled = false,
}) => {
  const finalPrice = plan.salePrice ? parseDecimal(plan.salePrice) : parseDecimal(plan.price);
  const originalPrice = plan.salePrice ? parseDecimal(plan.price) : null;

  return (
    <Card className="bg-white rounded-2xl border-2 border-gray-200 overflow-hidden mb-4">
      <View className="p-5 relative">
        {/* Popular Badge */}
        {plan.topPlacement && (
          <View className="absolute top-4 right-4 bg-purple-500 px-2 py-1 rounded">
            <Text className="text-white text-xs font-bold">POPULAR</Text>
          </View>
        )}

        {/* Plan Name and Price */}
        <View className="mb-4">
          <Text className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</Text>
          <View className="flex-row items-baseline gap-2 mb-1">
            <Text className="text-3xl font-bold text-[#1c4233]">
              {plan.currency} {finalPrice.toFixed(2)}
            </Text>
            {originalPrice && (
              <Text className="text-lg text-gray-500 line-through">
                {plan.currency} {originalPrice.toFixed(2)}
              </Text>
            )}
          </View>
          <Text className="text-sm text-gray-600">
            {formatBillingFrequency(plan.intervalCount, plan.billingInterval)}
          </Text>
        </View>

        {/* Description */}
        {plan.description && (
          <Text className="text-gray-600 mb-4">{plan.description}</Text>
        )}

        {/* Features */}
        <View className="space-y-2 mb-6">
          {plan.verifiedBadge && (
            <View className="flex-row items-center">
              <Icon name="check-circle" size={16} color="#10b981" />
              <Text className="text-sm text-gray-700 ml-2">Verified Badge</Text>
            </View>
          )}
          {plan.topPlacement && (
            <View className="flex-row items-center">
              <Icon name="check-circle" size={16} color="#10b981" />
              <Text className="text-sm text-gray-700 ml-2">Top Placement in Listings</Text>
            </View>
          )}
          {plan.allowAdvertisements && (
            <View className="flex-row items-center">
              <Icon name="check-circle" size={16} color="#10b981" />
              <Text className="text-sm text-gray-700 ml-2">
                Create Advertisements{plan.maxAdvertisements ? ` (${plan.maxAdvertisements} max)` : ''}
              </Text>
            </View>
          )}
        </View>

        {/* Subscribe Button */}
        <TouchableOpacity
          onPress={() => onSubscribe(plan)}
          disabled={disabled}
          className={`flex-row items-center justify-center bg-[#1c4233] px-4 py-3 rounded-lg ${
            disabled ? 'opacity-50' : ''
          }`}
        >
          <Icon name="credit-card" size={18} color="#ffffff" />
          <Text className="text-white font-semibold ml-2">Subscribe Now</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );
};


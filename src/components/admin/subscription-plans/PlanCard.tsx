import React, { useState } from 'react';
import { View, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { SubscriptionPlan, parseDecimal } from '../../../services/subscription.service';

interface PlanCardProps {
  plan: SubscriptionPlan;
  onEdit: (plan: SubscriptionPlan) => void;
  onArchive: (plan: SubscriptionPlan) => void;
}

export default function PlanCard({ plan, onEdit, onArchive }: PlanCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  const displayPrice = plan.salePrice ? parseDecimal(plan.salePrice) : parseDecimal(plan.price);
  const originalPrice = plan.salePrice ? parseDecimal(plan.price) : null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800';
      case 'DRAFT':
        return 'bg-yellow-100 text-yellow-800';
      case 'INACTIVE':
        return 'bg-gray-100 text-gray-800';
      case 'ARCHIVED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getBillingText = () => {
    const interval = plan.billingInterval.toLowerCase();
    const count = plan.intervalCount;
    return `${count} ${interval}${count > 1 ? 's' : ''}`;
  };

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-3">
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-1">
          <View className="flex-row items-center gap-2 mb-1">
            <Text className="text-lg font-bold text-gray-900">
              {plan.name}
            </Text>
            {plan.isSponsorPlan && (
              <View className="bg-amber-100 px-2 py-0.5 rounded-full">
                <Text className="text-xs font-medium text-amber-800">Sponsor</Text>
              </View>
            )}
          </View>
          <Text className="text-xs text-gray-500">/{plan.slug}</Text>
        </View>
        <TouchableOpacity
          onPress={() => setShowMenu(!showMenu)}
          className="p-2"
        >
          <Icon name="dots-vertical" size={20} color="#6b7280" />
        </TouchableOpacity>
      </View>

      {/* Price */}
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-sm text-gray-600">Price:</Text>
        <View className="flex-row items-center gap-2">
          <Text className="text-lg font-bold text-gray-900">
            {plan.currency} {displayPrice.toFixed(2)}
          </Text>
          {originalPrice && (
            <Text className="text-sm text-gray-500 line-through">
              {plan.currency} {originalPrice.toFixed(2)}
            </Text>
          )}
        </View>
      </View>

      {/* Billing */}
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-sm text-gray-600">Billing:</Text>
        <Text className="text-sm text-gray-900">{getBillingText()}</Text>
      </View>

      {/* Status */}
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-sm text-gray-600">Status:</Text>
        <View className={`px-2 py-1 rounded-full ${getStatusColor(plan.status)}`}>
          <Text className="text-xs font-medium">{plan.status}</Text>
        </View>
      </View>

      {/* Description */}
      {plan.description && (
        <Text className="text-sm text-gray-600 mb-3" numberOfLines={2}>
          {plan.description}
        </Text>
      )}

      {/* Menu */}
      {showMenu && (
        <View className="mt-3 pt-3 border-t border-gray-200">
          <TouchableOpacity
            onPress={() => {
              onEdit(plan);
              setShowMenu(false);
            }}
            className="flex-row items-center gap-2 py-2"
          >
            <Icon name="pencil-outline" size={18} color="#1c4233" />
            <Text className="text-sm text-gray-700">Edit Plan</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              onArchive(plan);
              setShowMenu(false);
            }}
            className="flex-row items-center gap-2 py-2"
          >
            <Icon name="archive-outline" size={18} color="#ef4444" />
            <Text className="text-sm text-red-600">Archive Plan</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}


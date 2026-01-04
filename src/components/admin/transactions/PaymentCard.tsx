import React from 'react';
import { View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Payment } from '../../../services/admin.service';
import { format } from 'date-fns';

interface PaymentCardProps {
  payment: Payment;
}

export default function PaymentCard({ payment }: PaymentCardProps) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return { color: '#10b981', bg: '#10b98120', icon: 'check-circle' };
      case 'PENDING':
        return { color: '#f59e0b', bg: '#f59e0b20', icon: 'clock-outline' };
      case 'FAILED':
        return { color: '#ef4444', bg: '#ef444420', icon: 'close-circle' };
      case 'REFUNDED':
        return { color: '#f97316', bg: '#f9731620', icon: 'alert-circle' };
      default:
        return { color: '#6b7280', bg: '#6b728020', icon: 'help-circle' };
    }
  };

  const statusConfig = getStatusConfig(payment.status);

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-3">
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-1">
          <View className="flex-row items-center gap-2 mb-1">
            <Icon name="store" size={16} color="#6b7280" />
            <Text className="font-semibold text-gray-900 text-base" numberOfLines={1}>
              {payment.business?.name || 'Unknown Business'}
            </Text>
          </View>
          {payment.user && (
            <View className="flex-row items-center gap-2 mb-1">
              <Icon name="account" size={14} color="#9ca3af" />
              <Text className="text-sm text-gray-600">
                {payment.user.firstName} {payment.user.lastName}
              </Text>
            </View>
          )}
          {payment.user?.email && (
            <Text className="text-xs text-gray-500 ml-6">{payment.user.email}</Text>
          )}
        </View>
        <View
          className="px-2 py-1 rounded flex-row items-center gap-1"
          style={{ backgroundColor: statusConfig.bg }}
        >
          <Icon name={statusConfig.icon} size={12} color={statusConfig.color} />
          <Text className="text-xs font-medium" style={{ color: statusConfig.color }}>
            {payment.status}
          </Text>
        </View>
      </View>

      <View className="border-t border-gray-100 pt-3 mt-2">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-sm text-gray-600">Amount</Text>
          <Text className="text-lg font-bold text-gray-900">
            {payment.currency} {payment.amount.toFixed(2)}
          </Text>
        </View>
        {payment.paymentMethod && (
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-sm text-gray-600">Payment Method</Text>
            <Text className="text-sm text-gray-900">{payment.paymentMethod}</Text>
          </View>
        )}
        {payment.transactionId && (
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-sm text-gray-600">Transaction ID</Text>
            <Text className="text-xs font-mono text-gray-500" numberOfLines={1}>
              {payment.transactionId}
            </Text>
          </View>
        )}
        <View className="flex-row items-center justify-between">
          <Text className="text-sm text-gray-600">Date</Text>
          <View className="flex-row items-center gap-1">
            <Icon name="calendar-outline" size={14} color="#9ca3af" />
            <Text className="text-sm text-gray-600">
              {format(new Date(payment.createdAt), 'MMM dd, yyyy')}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}


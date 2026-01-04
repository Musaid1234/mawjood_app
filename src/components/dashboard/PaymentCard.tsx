import React from 'react';
import { View } from 'react-native';
import { Text, Card } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Payment } from '../../services/payment.service';

interface PaymentCardProps {
  payment: Payment;
  currency: string;
}

const statusConfig: Record<string, { bg: string; text: string; icon: string }> = {
  COMPLETED: { bg: '#d1fae5', text: '#065f46', icon: 'check-circle' },
  PENDING: { bg: '#fef3c7', text: '#92400e', icon: 'clock-outline' },
  FAILED: { bg: '#fee2e2', text: '#991b1b', icon: 'close-circle' },
  REFUNDED: { bg: '#fed7aa', text: '#9a3412', icon: 'alert-circle' },
};

export const PaymentCard: React.FC<PaymentCardProps> = ({
  payment,
  currency,
}) => {
  const status = statusConfig[payment.status] || statusConfig.PENDING;
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  };

  return (
    <Card className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm mb-4">
      <View className="p-4">
        {/* Header: Business and Status */}
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-1 pr-2">
            <Text className="text-base font-bold text-gray-900" numberOfLines={1}>
              {payment.business?.name || 'N/A'}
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
              {payment.status}
            </Text>
          </View>
        </View>

        {/* Payment Details */}
        <View className="space-y-2 mb-3">
          <View className="flex-row items-center">
            <Icon name="credit-card-outline" size={14} color="#6b7280" />
            <Text className="text-xs text-gray-600 ml-1.5">
              {payment.paymentMethod || 'N/A'}
            </Text>
          </View>
          
          <View className="flex-row items-center">
            <Icon name="calendar-outline" size={14} color="#6b7280" />
            <Text className="text-xs text-gray-600 ml-1.5">
              {formatDate(payment.createdAt)}
            </Text>
          </View>

          {payment.transactionId && (
            <View className="flex-row items-center">
              <Icon name="identifier" size={14} color="#6b7280" />
              <Text className="text-xs text-gray-500 ml-1.5 font-mono" numberOfLines={1}>
                {payment.transactionId}
              </Text>
            </View>
          )}
        </View>

        {/* Amount */}
        <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
          <Text className="text-xs text-gray-500">Amount</Text>
          <Text className="text-base font-semibold text-gray-900">
            {currency} {payment.amount.toFixed(2)}
          </Text>
        </View>
      </View>
    </Card>
  );
};


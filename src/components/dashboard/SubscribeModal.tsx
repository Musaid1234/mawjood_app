import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, ScrollView, Modal, ActivityIndicator, Linking } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { SubscriptionPlan, parseDecimal } from '../../services/subscription.service';
import { Business } from '../../services/business.service';

interface SubscribeModalProps {
  visible: boolean;
  plan: SubscriptionPlan | null;
  businesses: Business[];
  selectedBusinessId: string;
  onClose: () => void;
  onConfirm: (businessId: string) => void;
  isSubscribing?: boolean;
}

export const SubscribeModal: React.FC<SubscribeModalProps> = ({
  visible,
  plan,
  businesses,
  selectedBusinessId,
  onClose,
  onConfirm,
  isSubscribing = false,
}) => {
  const [localBusinessId, setLocalBusinessId] = useState(selectedBusinessId);

  useEffect(() => {
    if (visible) {
      setLocalBusinessId(selectedBusinessId || (businesses.length === 1 ? businesses[0]?.id || '' : ''));
    }
  }, [visible, selectedBusinessId, businesses]);

  const selectedBusiness = businesses.find(b => b.id === localBusinessId);
  const isBusinessApproved = selectedBusiness?.status === 'APPROVED';

  if (!plan) return null;

  const finalPrice = plan.salePrice ? parseDecimal(plan.salePrice) : parseDecimal(plan.price);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[85%]">
          {/* Header */}
          <View className="flex-row justify-between items-center p-4 border-b border-gray-200">
            <View className="flex-1 pr-2">
              <Text className="text-lg font-bold text-gray-900">
                Subscribe to {plan.name}
              </Text>
              <Text className="text-sm text-gray-500 mt-1">
                Select a business to subscribe to this plan
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              disabled={isSubscribing}
              className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center"
            >
              <Icon name="close" size={24} color="#1a1a1a" />
            </TouchableOpacity>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 16 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Plan Price */}
            <View className="bg-gray-50 rounded-lg p-4 mb-4">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="font-semibold text-gray-700">Plan Price:</Text>
                <Text className="text-xl font-bold text-[#1c4233]">
                  {plan.currency} {finalPrice.toFixed(2)}
                </Text>
              </View>
              <Text className="text-sm text-gray-600">
                Billing: {plan.intervalCount} {plan.billingInterval.toLowerCase()}
                {plan.intervalCount > 1 ? 's' : ''}
              </Text>
            </View>

            {/* Business Selection */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Select Business
              </Text>
              {businesses.map((business) => (
                <TouchableOpacity
                  key={business.id}
                  onPress={() => setLocalBusinessId(business.id)}
                  disabled={isSubscribing}
                  className={`p-3 rounded-lg border-2 mb-2 ${
                    localBusinessId === business.id
                      ? 'border-[#1c4233] bg-[#1c4233]/5'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1">
                      <Text className="text-sm font-medium text-gray-900">
                        {business.name}
                      </Text>
                      {business.status !== 'APPROVED' && (
                        <Text className="text-xs text-gray-500 mt-0.5">
                          (Pending Approval)
                        </Text>
                      )}
                    </View>
                    {localBusinessId === business.id && (
                      <Icon name="check-circle" size={20} color="#1c4233" />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* Warning for unapproved business */}
            {localBusinessId && !isBusinessApproved && (
              <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                <Text className="text-sm text-red-800">
                  <Text className="font-semibold">Note:</Text> This business is pending approval. You can only purchase subscriptions for approved businesses.
                </Text>
              </View>
            )}

            {/* Payment Info */}
            <View className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <Text className="text-sm text-blue-800">
                <Text className="font-semibold">Secure Payment:</Text> You will be redirected to PayTabs secure payment gateway to complete your purchase.
              </Text>
            </View>
          </ScrollView>

          {/* Footer */}
          <View className="px-4 pb-6 pt-4 border-t border-gray-200 flex-row gap-3">
            <TouchableOpacity
              onPress={onClose}
              disabled={isSubscribing}
              className="flex-1 border-2 border-gray-300 py-3 rounded-lg items-center"
            >
              <Text className="text-gray-700 font-semibold">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onConfirm(localBusinessId)}
              disabled={!localBusinessId || isSubscribing || !isBusinessApproved}
              className="flex-1 bg-primary py-3 rounded-lg items-center flex-row justify-center"
            >
              {isSubscribing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-semibold">Confirm Subscription</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};


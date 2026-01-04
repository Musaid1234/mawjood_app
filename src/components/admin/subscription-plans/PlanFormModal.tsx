import React, { useState, useEffect } from 'react';
import { View, Modal, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { SubscriptionPlan } from '../../../services/subscription.service';
import CustomPicker from '../users/CustomPicker';

export interface PlanFormValues {
  name: string;
  slug: string;
  description: string;
  price: string;
  salePrice: string;
  currency: string;
  status: 'DRAFT' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  billingInterval: 'DAY' | 'WEEK' | 'MONTH' | 'YEAR' | 'CUSTOM';
  intervalCount: string;
  customIntervalDays: string;
  isSponsorPlan: boolean;
  verifiedBadge: boolean;
  topPlacement: boolean;
  allowAdvertisements: boolean;
  maxAdvertisements: string;
  couponCode: string;
  couponType: 'NONE' | 'PERCENTAGE' | 'AMOUNT';
  couponValue: string;
  couponMaxDiscount: string;
  couponStartsAt: string;
  couponEndsAt: string;
  couponUsageLimit: string;
  notes: string;
}

interface PlanFormModalProps {
  visible: boolean;
  onClose: () => void;
  formData: PlanFormValues;
  setFormData: React.Dispatch<React.SetStateAction<PlanFormValues>>;
  editingPlan: SubscriptionPlan | null;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export default function PlanFormModal({
  visible,
  onClose,
  formData,
  setFormData,
  editingPlan,
  onSubmit,
  isSubmitting,
}: PlanFormModalProps) {
  // Auto-generate slug from name
  useEffect(() => {
    if (!editingPlan && formData.name) {
      const generatedSlug = formData.name
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setFormData((prev) => ({ ...prev, slug: generatedSlug }));
    }
  }, [formData.name, editingPlan]);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[90%]">
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <Text className="text-xl font-bold text-gray-900">
              {editingPlan ? 'Edit Subscription Plan' : 'Create Subscription Plan'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView className="p-4" showsVerticalScrollIndicator={false}>
            <Text className="text-sm text-gray-600 mb-4">
              {editingPlan
                ? 'Update the subscription plan details'
                : 'Create a new subscription plan for businesses'}
            </Text>

            {/* Name and Slug */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Name *</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-3 text-gray-900"
                placeholder="Plan name"
                value={formData.name}
                onChangeText={(value) => setFormData((prev) => ({ ...prev, name: value }))}
              />
            </View>

            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Slug *</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-3 text-gray-900"
                placeholder="plan-slug"
                value={formData.slug}
                onChangeText={(value) => setFormData((prev) => ({ ...prev, slug: value }))}
              />
            </View>

            {/* Description */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Description</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900 min-h-[80px]"
                placeholder="Plan description"
                multiline
                textAlignVertical="top"
                value={formData.description}
                onChangeText={(value) => setFormData((prev) => ({ ...prev, description: value }))}
              />
            </View>

            {/* Price, Sale Price, Currency */}
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1">
                <Text className="text-sm font-medium text-gray-700 mb-2">
                  Price {!formData.isSponsorPlan && '*'}
                </Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-3 text-gray-900"
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  value={formData.isSponsorPlan ? '0' : formData.price}
                  onChangeText={(value) => setFormData((prev) => ({ ...prev, price: value }))}
                  editable={!formData.isSponsorPlan}
                />
                {formData.isSponsorPlan && (
                  <Text className="text-xs text-gray-500 mt-1">Price is automatically set to 0 for sponsor plans</Text>
                )}
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-gray-700 mb-2">Sale Price</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-3 text-gray-900"
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  value={formData.salePrice}
                  onChangeText={(value) => setFormData((prev) => ({ ...prev, salePrice: value }))}
                />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-gray-700 mb-2">Currency</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-3 text-gray-900"
                  placeholder="SAR"
                  value={formData.currency}
                  onChangeText={(value) => setFormData((prev) => ({ ...prev, currency: value }))}
                />
              </View>
            </View>

            {/* Billing Interval, Interval Count, Status */}
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1">
                <Text className="text-sm font-medium text-gray-700 mb-2">Billing Interval</Text>
                <CustomPicker
                  value={formData.billingInterval}
                  items={[
                    { label: 'Day', value: 'DAY' },
                    { label: 'Week', value: 'WEEK' },
                    { label: 'Month', value: 'MONTH' },
                    { label: 'Year', value: 'YEAR' },
                    { label: 'Custom', value: 'CUSTOM' },
                  ]}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, billingInterval: value as PlanFormValues['billingInterval'] }))
                  }
                />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-gray-700 mb-2">Interval Count</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-3 text-gray-900"
                  placeholder="1"
                  keyboardType="number-pad"
                  value={formData.intervalCount}
                  onChangeText={(value) => setFormData((prev) => ({ ...prev, intervalCount: value }))}
                />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-gray-700 mb-2">Status</Text>
                <CustomPicker
                  value={formData.status}
                  items={[
                    { label: 'Draft', value: 'DRAFT' },
                    { label: 'Active', value: 'ACTIVE' },
                    { label: 'Inactive', value: 'INACTIVE' },
                    { label: 'Archived', value: 'ARCHIVED' },
                  ]}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, status: value as PlanFormValues['status'] }))
                  }
                />
              </View>
            </View>

            {/* Custom Interval Days */}
            {formData.billingInterval === 'CUSTOM' && (
              <View className="mb-4">
                <Text className="text-sm font-medium text-gray-700 mb-2">Custom Days</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-3 text-gray-900"
                  placeholder="30"
                  keyboardType="number-pad"
                  value={formData.customIntervalDays}
                  onChangeText={(value) => setFormData((prev) => ({ ...prev, customIntervalDays: value }))}
                />
              </View>
            )}

            {/* Sponsor Plan Checkbox */}
            <View className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <TouchableOpacity
                onPress={() => {
                  const isChecked = !formData.isSponsorPlan;
                  setFormData((prev) => ({
                    ...prev,
                    isSponsorPlan: isChecked,
                    price: isChecked ? '0' : prev.price || '',
                  }));
                }}
                className="flex-row items-start gap-3"
              >
                <View className="mt-1">
                  <View
                    className={`w-5 h-5 border-2 rounded ${
                      formData.isSponsorPlan
                        ? 'bg-[#1c4233] border-[#1c4233]'
                        : 'border-gray-300 bg-white'
                    } items-center justify-center`}
                  >
                    {formData.isSponsorPlan && <Icon name="check" size={14} color="white" />}
                  </View>
                </View>
                <View className="flex-1">
                  <Text className="font-medium text-gray-900 mb-1">Sponsor Plan (Admin Only)</Text>
                  <Text className="text-sm text-gray-600">
                    This plan will not be visible to regular users. Only admins can manually assign this plan to
                    businesses without payment.
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Notes */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Notes</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900 min-h-[80px]"
                placeholder="Additional notes..."
                multiline
                textAlignVertical="top"
                value={formData.notes}
                onChangeText={(value) => setFormData((prev) => ({ ...prev, notes: value }))}
              />
            </View>

            {/* Actions */}
            <View className="flex-row gap-3 mt-4">
              <TouchableOpacity
                onPress={onClose}
                className="flex-1 border border-gray-200 rounded-lg py-3 items-center"
              >
                <Text className="text-gray-700 font-medium">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={onSubmit}
                disabled={isSubmitting || !formData.name || !formData.slug}
                className="flex-1 bg-[#1c4233] rounded-lg py-3 items-center"
                style={{ opacity: isSubmitting || !formData.name || !formData.slug ? 0.5 : 1 }}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white font-medium">{editingPlan ? 'Update' : 'Create'}</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}


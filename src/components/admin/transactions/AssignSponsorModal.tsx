import React, { useState, useEffect } from 'react';
import { View, Modal, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { subscriptionService } from '../../../services/subscription.service';
import { adminService } from '../../../services/admin.service';
import DatePicker from 'react-native-date-picker';
import { format } from 'date-fns';
import Toast from 'react-native-toast-message';

interface AssignSponsorModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface Business {
  id: string;
  name: string;
  slug: string;
  city?: {
    name: string;
  };
}

export default function AssignSponsorModal({ visible, onClose, onSuccess }: AssignSponsorModalProps) {
  const queryClient = useQueryClient();
  const [businessSearch, setBusinessSearch] = useState('');
  const [selectedBusinessId, setSelectedBusinessId] = useState('');
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endsAt, setEndsAt] = useState<Date | undefined>();
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [notes, setNotes] = useState('');

  // Search businesses
  const { data: businessesData, isLoading: loadingBusinesses } = useQuery({
    queryKey: ['admin-businesses-search', businessSearch],
    queryFn: async () => {
      const response = await adminService.getAllBusinesses({
        search: businessSearch,
        limit: 20,
        page: 1,
        status: 'APPROVED',
      });
      return response.data.businesses || [];
    },
    enabled: visible && businessSearch.length >= 2,
  });

  const businesses = (businessesData || []).filter((b: any) => b.status === 'APPROVED');

  // Check if selected business has active sponsor subscription
  const { data: existingSubscriptionData } = useQuery({
    queryKey: ['business-sponsor-subscription', selectedBusinessId],
    queryFn: async () => {
      if (!selectedBusinessId) return null;
      try {
        const response = await adminService.getAllSubscriptions({
          businessId: selectedBusinessId,
          status: 'ACTIVE',
          limit: 100,
        });
        const subscriptions = response.data.subscriptions || [];
        return subscriptions.find((sub: any) =>
          sub.plan?.isSponsorPlan === true || sub.metadata?.isSponsorSubscription === true
        ) || null;
      } catch (error) {
        console.error('Error checking active sponsor subscription:', error);
        return null;
      }
    },
    enabled: !!selectedBusinessId && visible,
  });

  const existingSubscription = existingSubscriptionData || null;
  const hasActiveSponsorSubscription = !!(existingSubscription &&
    existingSubscription.status === 'ACTIVE' &&
    new Date(existingSubscription.endsAt) > new Date());

  const assignMutation = useMutation({
    mutationFn: (data: any) => subscriptionService.assignSponsorSubscription(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminSubscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['business-sponsor-subscription'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'Sponsor access assigned successfully' });
      handleClose();
      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to assign sponsor access' });
    },
  });

  const handleClose = () => {
    setBusinessSearch('');
    setSelectedBusinessId('');
    setStartDate(undefined);
    setEndsAt(undefined);
    setNotes('');
    onClose();
  };

  const handleSubmit = async () => {
    if (!selectedBusinessId) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Please select a business' });
      return;
    }

    if (hasActiveSponsorSubscription) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'This business already has an active sponsor subscription. Please wait until it expires.',
      });
      return;
    }

    // No planId needed - backend will auto-create or find a sponsor plan
    assignMutation.mutate({
      businessId: selectedBusinessId,
      startDate: startDate ? format(startDate, 'yyyy-MM-dd') : undefined,
      endsAt: endsAt ? format(endsAt, 'yyyy-MM-dd') : undefined,
      notes: notes || undefined,
    });
  };

  useEffect(() => {
    if (!visible) {
      handleClose();
    }
  }, [visible]);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[90%]">
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <Text className="text-xl font-bold text-gray-900">Assign Sponsor Access</Text>
            <TouchableOpacity onPress={handleClose}>
              <Icon name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView className="p-4" showsVerticalScrollIndicator={false}>
            <Text className="text-sm text-gray-600 mb-4">
              Grant premium sponsor access to a business without requiring payment. A default sponsor plan will be created automatically if needed.
            </Text>

            {/* Business Search */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Search Business *</Text>
              <View className="relative">
                <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
                  <Icon name="magnify" size={20} color="#9ca3af" />
                </View>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-gray-900"
                  placeholder="Search by business name..."
                  value={businessSearch}
                  onChangeText={setBusinessSearch}
                />
              </View>
              {businessSearch.length >= 2 && (
                <View className="mt-2 max-h-48 border border-gray-200 rounded-lg overflow-hidden">
                  {loadingBusinesses ? (
                    <View className="p-4 items-center">
                      <ActivityIndicator size="small" color="#1c4233" />
                    </View>
                  ) : businesses.length === 0 ? (
                    <View className="p-4">
                      <Text className="text-sm text-gray-500 text-center">No businesses found</Text>
                    </View>
                  ) : (
                    businesses.map((business: Business) => (
                      <TouchableOpacity
                        key={business.id}
                        onPress={() => {
                          setSelectedBusinessId(business.id);
                          setBusinessSearch(business.name);
                        }}
                        className={`p-3 border-b border-gray-100 ${
                          selectedBusinessId === business.id ? 'bg-[#1c4233]/10' : ''
                        }`}
                      >
                        <Text className="font-medium text-sm text-gray-900">{business.name}</Text>
                        {business.city && (
                          <Text className="text-xs text-gray-500">{business.city.name}</Text>
                        )}
                      </TouchableOpacity>
                    ))
                  )}
                </View>
              )}
              {hasActiveSponsorSubscription && selectedBusinessId && (
                <View className="mt-2 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <View className="flex-row items-start gap-2">
                    <Icon name="alert-circle" size={16} color="#f59e0b" />
                    <View className="flex-1">
                      <Text className="text-xs text-amber-800">
                        This business already has an active sponsor subscription. It will expire on{' '}
                        {existingSubscription?.endsAt
                          ? format(new Date(existingSubscription.endsAt), 'MMM dd, yyyy')
                          : 'N/A'}
                        . Please wait until it expires before assigning a new one.
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </View>

            {/* Start Date and End Date */}
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1">
                <Text className="text-sm font-medium text-gray-700 mb-2">Start Date</Text>
                <TouchableOpacity
                  onPress={() => setShowStartDatePicker(true)}
                  className="border border-gray-200 rounded-lg px-3 py-3 flex-row items-center justify-between bg-gray-50"
                >
                  <Text className="text-sm text-gray-700">
                    {startDate ? format(startDate, 'MMM dd, yyyy') : 'Pick a date'}
                  </Text>
                  <Icon name="calendar" size={16} color="#6b7280" />
                </TouchableOpacity>
                {startDate && (
                  <TouchableOpacity
                    onPress={() => setStartDate(undefined)}
                    className="mt-2 flex-row items-center gap-1"
                  >
                    <Icon name="close" size={14} color="#6b7280" />
                    <Text className="text-xs text-gray-600">Clear</Text>
                  </TouchableOpacity>
                )}
                <Text className="text-xs text-gray-500 mt-1">Leave empty to start today</Text>
              </View>

              <View className="flex-1">
                <Text className="text-sm font-medium text-gray-700 mb-2">End Date (Optional)</Text>
                <TouchableOpacity
                  onPress={() => setShowEndDatePicker(true)}
                  className="border border-gray-200 rounded-lg px-3 py-3 flex-row items-center justify-between bg-gray-50"
                >
                  <Text className="text-sm text-gray-700">
                    {endsAt ? format(endsAt, 'MMM dd, yyyy') : 'Pick a date'}
                  </Text>
                  <Icon name="calendar" size={16} color="#6b7280" />
                </TouchableOpacity>
                {endsAt && (
                  <TouchableOpacity
                    onPress={() => setEndsAt(undefined)}
                    className="mt-2 flex-row items-center gap-1"
                  >
                    <Icon name="close" size={14} color="#6b7280" />
                    <Text className="text-xs text-gray-600">Clear</Text>
                  </TouchableOpacity>
                )}
                <Text className="text-xs text-gray-500 mt-1">Leave empty to use plan duration</Text>
              </View>
            </View>

            {/* Notes */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Notes (Optional)</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900 min-h-[80px]"
                placeholder="Add any notes about this sponsor assignment..."
                multiline
                textAlignVertical="top"
                value={notes}
                onChangeText={setNotes}
              />
            </View>

            {/* Actions */}
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={handleClose}
                className="flex-1 border border-gray-200 rounded-lg py-3 items-center"
              >
                <Text className="text-gray-700 font-medium">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={!selectedBusinessId || assignMutation.isPending || hasActiveSponsorSubscription}
                className="flex-1 bg-[#1c4233] rounded-lg py-3 items-center"
                style={{ opacity: !selectedBusinessId || assignMutation.isPending || hasActiveSponsorSubscription ? 0.5 : 1 }}
              >
                {assignMutation.isPending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white font-medium">Assign Sponsor Access</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>

          {showStartDatePicker && (
            <DatePicker
              modal
              open={true}
              date={startDate || new Date()}
              mode="date"
              onConfirm={(selectedDate) => {
                setShowStartDatePicker(false);
                setStartDate(selectedDate);
              }}
              onCancel={() => setShowStartDatePicker(false)}
              minimumDate={new Date()}
            />
          )}

          {showEndDatePicker && (
            <DatePicker
              modal
              open={true}
              date={endsAt || new Date()}
              mode="date"
              onConfirm={(selectedDate) => {
                setShowEndDatePicker(false);
                setEndsAt(selectedDate);
              }}
              onCancel={() => setShowEndDatePicker(false)}
              minimumDate={startDate || new Date()}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}


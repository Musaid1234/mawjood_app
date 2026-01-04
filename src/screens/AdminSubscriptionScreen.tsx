import React, { useState, useEffect } from 'react';
import { View, ScrollView, RefreshControl, TouchableOpacity, StatusBar, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../components/common/Text';
import Toast from 'react-native-toast-message';
import { subscriptionService, SubscriptionPlan, parseDecimal } from '../services/subscription.service';
import PlanCard from '../components/admin/subscription-plans/PlanCard';
import PlanFormModal, { PlanFormValues } from '../components/admin/subscription-plans/PlanFormModal';
import ArchiveConfirmModal from '../components/admin/subscription-plans/ArchiveConfirmModal';

export default function AdminSubscriptionScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [planToArchive, setPlanToArchive] = useState<SubscriptionPlan | null>(null);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [formData, setFormData] = useState<PlanFormValues>({
    name: '',
    slug: '',
    description: '',
    price: '',
    salePrice: '',
    currency: 'SAR',
    status: 'ACTIVE',
    billingInterval: 'MONTH',
    intervalCount: '1',
    customIntervalDays: '',
    isSponsorPlan: false,
    verifiedBadge: false,
    topPlacement: false,
    allowAdvertisements: false,
    maxAdvertisements: '',
    couponCode: '',
    couponType: 'NONE',
    couponValue: '',
    couponMaxDiscount: '',
    couponStartsAt: '',
    couponEndsAt: '',
    couponUsageLimit: '',
    notes: '',
  });

  // Fetch subscription plans
  const {
    data: plansData,
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ['subscription-plans', 'all'],
    queryFn: async () => {
      const response = await subscriptionService.getSubscriptionPlans({
        page: 1,
        limit: 100,
        includeSponsor: 'true',
      });
      return response.data.plans || [];
    },
  });

  const plans = plansData || [];

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: any) => subscriptionService.createSubscriptionPlan(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscription-plans'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'Subscription plan created successfully' });
      setIsFormModalOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to create subscription plan' });
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => subscriptionService.updateSubscriptionPlan(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscription-plans'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'Subscription plan updated successfully' });
      setIsFormModalOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to update subscription plan' });
    },
  });

  // Archive mutation
  const archiveMutation = useMutation({
    mutationFn: (id: string) => subscriptionService.archiveSubscriptionPlan(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscription-plans'] });
      Toast.show({ type: 'success', text1: 'Success', text2: 'Subscription plan archived successfully' });
      setIsArchiveModalOpen(false);
      setPlanToArchive(null);
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to archive subscription plan' });
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      description: '',
      price: '',
      salePrice: '',
      currency: 'SAR',
      status: 'ACTIVE',
      billingInterval: 'MONTH',
      intervalCount: '1',
      customIntervalDays: '',
      isSponsorPlan: false,
      verifiedBadge: false,
      topPlacement: false,
      allowAdvertisements: false,
      maxAdvertisements: '',
      couponCode: '',
      couponType: 'NONE',
      couponValue: '',
      couponMaxDiscount: '',
      couponStartsAt: '',
      couponEndsAt: '',
      couponUsageLimit: '',
      notes: '',
    });
    setEditingPlan(null);
  };

  const handleFormModalClose = () => {
    setIsFormModalOpen(false);
    resetForm();
  };

  const handleEdit = (plan: SubscriptionPlan) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      slug: plan.slug,
      description: plan.description || '',
      price: parseDecimal(plan.price).toString(),
      salePrice: plan.salePrice ? parseDecimal(plan.salePrice).toString() : '',
      currency: plan.currency,
      status: plan.status,
      billingInterval: plan.billingInterval,
      intervalCount: plan.intervalCount.toString(),
      customIntervalDays: plan.customIntervalDays?.toString() || '',
      isSponsorPlan: plan.isSponsorPlan || false,
      verifiedBadge: plan.verifiedBadge || false,
      topPlacement: plan.topPlacement || false,
      allowAdvertisements: plan.allowAdvertisements || false,
      maxAdvertisements: plan.maxAdvertisements?.toString() || '',
      couponCode: plan.couponCode || '',
      couponType: plan.couponType || 'NONE',
      couponValue: plan.couponValue ? parseDecimal(plan.couponValue).toString() : '',
      couponMaxDiscount: plan.couponMaxDiscount ? parseDecimal(plan.couponMaxDiscount).toString() : '',
      couponStartsAt: plan.couponStartsAt || '',
      couponEndsAt: plan.couponEndsAt || '',
      couponUsageLimit: plan.couponUsageLimit?.toString() || '',
      notes: plan.notes || '',
    });
    setIsFormModalOpen(true);
  };

  const handleArchive = (plan: SubscriptionPlan) => {
    setPlanToArchive(plan);
    setIsArchiveModalOpen(true);
  };

  const handleSubmit = () => {
    // For sponsor plans, price defaults to 0 if not provided
    const priceValue = formData.isSponsorPlan
      ? formData.price ? parseFloat(formData.price) : 0
      : parseFloat(formData.price);

    const data: any = {
      name: formData.name,
      slug: formData.slug,
      description: formData.description || undefined,
      price: priceValue,
      salePrice: formData.salePrice ? parseFloat(formData.salePrice) : undefined,
      currency: formData.currency,
      status: formData.status,
      billingInterval: formData.billingInterval,
      intervalCount: parseInt(formData.intervalCount),
      customIntervalDays: formData.customIntervalDays ? parseInt(formData.customIntervalDays) : undefined,
      isSponsorPlan: formData.isSponsorPlan,
      verifiedBadge: formData.verifiedBadge,
      topPlacement: formData.topPlacement,
      allowAdvertisements: formData.allowAdvertisements,
      maxAdvertisements: formData.maxAdvertisements ? parseInt(formData.maxAdvertisements) : undefined,
      couponCode: formData.couponCode || undefined,
      couponType: formData.couponType,
      couponValue: formData.couponValue ? parseFloat(formData.couponValue) : undefined,
      couponMaxDiscount: formData.couponMaxDiscount ? parseFloat(formData.couponMaxDiscount) : undefined,
      couponStartsAt: formData.couponStartsAt || undefined,
      couponEndsAt: formData.couponEndsAt || undefined,
      couponUsageLimit: formData.couponUsageLimit ? parseInt(formData.couponUsageLimit) : undefined,
      notes: formData.notes || undefined,
    };

    if (editingPlan) {
      updateMutation.mutate({ id: editingPlan.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const confirmArchive = () => {
    if (!planToArchive) return;
    archiveMutation.mutate(planToArchive.id);
  };

  const onRefresh = async () => {
    await refetch();
  };

  if (isLoading && plans.length === 0) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-primary-50">
        <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
        <View className="absolute top-4 left-4 z-10">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="bg-white rounded-full p-2 shadow-md"
          >
            <Icon name="arrow-left" size={24} color="#1c4233" />
          </TouchableOpacity>
        </View>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#1c4233" />
          <Text className="text-gray-600 mt-4">Loading subscription plans...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-primary-50">
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
      {/* Back Button */}
      <View className="absolute top-4 left-4 z-10">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="bg-white rounded-full p-2 shadow-md"
        >
          <Icon name="arrow-left" size={24} color="#1c4233" />
        </TouchableOpacity>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={onRefresh} colors={['#1c4233']} />}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="px-4 pt-6 pb-4">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-1">
              <Text className="text-2xl font-bold text-gray-900 mb-1">Subscription Plans</Text>
              <Text className="text-sm text-gray-600">Manage subscription plans for businesses</Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                resetForm();
                setIsFormModalOpen(true);
              }}
              className="bg-[#1c4233] rounded-lg px-4 py-2 flex-row items-center"
            >
              <Icon name="plus" size={18} color="white" />
              <Text className="text-white font-medium ml-2">Create</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Plans List */}
        {isLoading && plans.length === 0 ? (
          <View className="flex-1 items-center justify-center py-12">
            <ActivityIndicator size="large" color="#1c4233" />
          </View>
        ) : plans.length > 0 ? (
          <View className="px-4">
            {plans.map((plan: SubscriptionPlan) => (
              <PlanCard key={plan.id} plan={plan} onEdit={handleEdit} onArchive={handleArchive} />
            ))}
          </View>
        ) : (
          <View className="flex-1 items-center justify-center px-4 py-12">
            <Icon name="credit-card-outline" size={64} color="#d1d5db" />
            <Text className="text-xl font-bold text-gray-900 mt-4 text-center">
              No Subscription Plans Found
            </Text>
            <Text className="text-sm text-gray-600 mt-2 text-center">
              Create your first plan to get started.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Plan Form Modal */}
      <PlanFormModal
        visible={isFormModalOpen}
        onClose={handleFormModalClose}
        formData={formData}
        setFormData={setFormData}
        editingPlan={editingPlan}
        onSubmit={handleSubmit}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      {/* Archive Confirm Modal */}
      <ArchiveConfirmModal
        visible={isArchiveModalOpen}
        plan={planToArchive}
        onClose={() => {
          setIsArchiveModalOpen(false);
          setPlanToArchive(null);
        }}
        onConfirm={confirmArchive}
        isArchiving={archiveMutation.isPending}
      />
    </SafeAreaView>
  );
}


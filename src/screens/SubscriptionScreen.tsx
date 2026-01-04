import React, { useState, useMemo } from 'react';
import { View, ScrollView, TouchableOpacity, RefreshControl, StatusBar, Linking } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { subscriptionService, SubscriptionPlan, BusinessSubscription, parseDecimal } from '../services/subscription.service';
import { businessService, Business } from '../services/business.service';
import { paymentService } from '../services/payment.service';
import { useCurrency } from '../hooks/useCurrency';
import { SubscriptionPlanCard } from '../components/dashboard/SubscriptionPlanCard';
import { CurrentSubscriptionCard } from '../components/dashboard/CurrentSubscriptionCard';
import { SubscribeModal } from '../components/dashboard/SubscribeModal';
import { SubscriptionPlanSkeleton } from '../components/skeletons/SubscriptionPlanSkeleton';
import Toast from 'react-native-toast-message';

const SubscriptionScreen = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { currency } = useCurrency();
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [selectedBusinessId, setSelectedBusinessId] = useState<string>('');
  const [modalVisible, setModalVisible] = useState(false);

  // Fetch plans
  const { data: plansData, isLoading: plansLoading, refetch: refetchPlans } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: () => subscriptionService.getSubscriptionPlans({ status: 'ACTIVE', limit: 100 }),
  });

  // Fetch businesses
  const { data: businesses, isLoading: businessesLoading } = useQuery<Business[]>({
    queryKey: ['my-businesses'],
    queryFn: () => businessService.getMyBusinesses(),
  });

  // Fetch subscriptions
  const { data: subscriptionsData, refetch: refetchSubscriptions, isRefetching } = useQuery({
    queryKey: ['subscriptions'],
    queryFn: () => subscriptionService.getSubscriptions({ limit: 100 }),
  });

  const allPlans = plansData?.data?.plans || [];
  const plans = useMemo(() => allPlans.filter((plan) => {
    if (plan.billingInterval === 'WEEK' && !plan.salePrice) return false;
    return true;
  }), [allPlans]);

  const subscriptions = subscriptionsData?.data?.subscriptions || [];

  const createSubscriptionMutation = useMutation({
    mutationFn: (data: { businessId: string; planId: string }) =>
      subscriptionService.createSubscription(data),
    onSuccess: async (response) => {
      try {
        const subscription = response.data;
        const plan = plans.find((p) => p.id === subscription.planId);
        const amount = subscription.totalAmount ? parseDecimal(subscription.totalAmount) : (plan ? parseDecimal(plan.price) : 0);
        const paymentResponse = await paymentService.createMobilePayment({
          businessId: subscription.businessId,
          amount: amount,
          currency: plan?.currency || currency,
          description: `Subscription payment for ${plan?.name || 'plan'}`,
        });
        if (paymentResponse.data.redirectUrl) {
          Toast.show({ type: 'success', text1: 'Redirecting to payment gateway...' });
          const canOpen = await Linking.canOpenURL(paymentResponse.data.redirectUrl);
          if (canOpen) await Linking.openURL(paymentResponse.data.redirectUrl);
        } else {
          Toast.show({ type: 'error', text1: 'Error', text2: 'Failed to get payment redirect URL' });
        }
        setModalVisible(false);
        queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      } catch (error: any) {
        Toast.show({ type: 'error', text1: 'Error', text2: error?.message || 'Failed to initiate payment' });
      }
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Error', text2: error?.response?.data?.message || error?.message || 'Failed to create subscription' });
    },
  });

  const handleSubscribe = (plan: SubscriptionPlan) => {
    if (!businesses || businesses.length === 0) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'You need to create a business first' });
      return;
    }
    setSelectedPlan(plan);
    setSelectedBusinessId(businesses.length === 1 ? businesses[0].id : '');
    setModalVisible(true);
  };

  const handleConfirmSubscribe = (businessId: string) => {
    if (!selectedPlan || !businessId) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Please select a business' });
      return;
    }
    const selectedBusiness = businesses?.find(b => b.id === businessId);
    if (selectedBusiness?.status !== 'APPROVED') {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Business must be approved before purchasing a subscription' });
      return;
    }
    const activeSubscription = subscriptions.find(
      (sub) => sub.businessId === businessId && sub.status === 'ACTIVE' && new Date(sub.endsAt) > new Date()
    );
    if (activeSubscription) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'This business already has an active subscription' });
      return;
    }
    createSubscriptionMutation.mutate({ businessId, planId: selectedPlan.id });
  };

  const getBusinessSubscription = (businessId: string) =>
    subscriptions.find((sub) => sub.businessId === businessId && sub.status === 'ACTIVE' && new Date(sub.endsAt) > new Date());

  const getPendingSubscription = (businessId: string) =>
    subscriptions.find((sub) => sub.businessId === businessId && sub.status === 'PENDING');

  if (plansLoading || businessesLoading) {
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
      
      <View className="absolute top-4 left-4 z-10">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="bg-white rounded-full p-2 shadow-md"
        >
          <Icon name="arrow-left" size={24} color="#1c4233" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetchPlans();
              refetchSubscriptions();
            }}
            colors={['#1c4233']}
          />
        }
      >
        <View className="px-4 pt-6">
          <Text className="text-2xl font-bold text-gray-900 mb-1">
            Subscription Plans
          </Text>
          <Text className="text-sm text-gray-500 mb-4">
            Choose a subscription plan to boost your business visibility
          </Text>

          {businesses && businesses.length === 0 && (
            <View className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <Text className="text-yellow-800">
                You need to create a business first before subscribing to a plan.
              </Text>
            </View>
          )}

          {plans.length === 0 ? (
            <View className="items-center py-12">
              <Text className="text-gray-500">No subscription plans available at the moment.</Text>
            </View>
          ) : (
            <View>
              {plans.map((plan) => (
                <SubscriptionPlanCard
                  key={plan.id}
                  plan={plan}
                  currency={currency}
                  onSubscribe={handleSubscribe}
                  disabled={!businesses || businesses.length === 0}
                />
              ))}
            </View>
          )}

          {/* Current Subscriptions */}
          {businesses && businesses.length > 0 && (
            <View className="mt-8">
              <Text className="text-xl font-bold text-gray-900 mb-4">Current Subscriptions</Text>
              {businesses.map((business) => {
                const activeSub = getBusinessSubscription(business.id);
                const pendingSub = getPendingSubscription(business.id);
                if (!activeSub && !pendingSub) return null;
                const subscription = pendingSub && !activeSub ? pendingSub : activeSub;
                const plan = plans.find((p) => p.id === subscription?.planId);
                return subscription ? (
                  <CurrentSubscriptionCard
                    key={business.id}
                    business={business}
                    subscription={subscription}
                    plan={plan}
                    isPending={!!pendingSub && !activeSub}
                  />
                ) : null;
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <SubscribeModal
        visible={modalVisible}
        plan={selectedPlan}
        businesses={businesses || []}
        selectedBusinessId={selectedBusinessId}
        onClose={() => {
          setModalVisible(false);
          setSelectedPlan(null);
          setSelectedBusinessId('');
        }}
        onConfirm={handleConfirmSubscribe}
        isSubscribing={createSubscriptionMutation.isPending}
      />
    </SafeAreaView>
  );
};

export default SubscriptionScreen;


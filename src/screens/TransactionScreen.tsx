import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, RefreshControl, StatusBar } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { businessService, Business } from '../services/business.service';
import { subscriptionService, BusinessSubscription } from '../services/subscription.service';
import { paymentService, Payment } from '../services/payment.service';
import { useCurrency } from '../hooks/useCurrency';
import { SubscriptionCard } from '../components/dashboard/SubscriptionCard';
import { PaymentCard } from '../components/dashboard/PaymentCard';
import { TransactionFilters } from '../components/dashboard/TransactionFilters';
import { SubscriptionSkeleton } from '../components/skeletons/SubscriptionSkeleton';
import { PaymentSkeleton } from '../components/skeletons/PaymentSkeleton';

type TabType = 'subscriptions' | 'payments';

const TransactionScreen = () => {
  const navigation = useNavigation();
  const { currency } = useCurrency();
  const [activeTab, setActiveTab] = useState<TabType>('subscriptions');
  const [selectedBusinessId, setSelectedBusinessId] = useState<string>('');
  const [subscriptionsPage, setSubscriptionsPage] = useState(1);
  const [paymentsPage, setPaymentsPage] = useState(1);
  const pageSize = 10;

  // Fetch user's businesses
  const { data: businesses, isLoading: businessesLoading } = useQuery<Business[]>({
    queryKey: ['my-businesses'],
    queryFn: () => businessService.getMyBusinesses(),
  });

  // Fetch subscriptions
  const { 
    data: subscriptionsData, 
    isLoading: subscriptionsLoading,
    refetch: refetchSubscriptions,
    isRefetching: isRefetchingSubscriptions,
  } = useQuery({
    queryKey: ['subscriptions', selectedBusinessId, subscriptionsPage],
    queryFn: () => subscriptionService.getSubscriptions({
      businessId: selectedBusinessId || undefined,
      page: subscriptionsPage,
      limit: pageSize,
    }),
    enabled: !!businesses && businesses.length > 0,
  });

  // Fetch payments
  const { 
    data: paymentsData, 
    isLoading: paymentsLoading,
    refetch: refetchPayments,
    isRefetching: isRefetchingPayments,
  } = useQuery({
    queryKey: ['payments', selectedBusinessId, paymentsPage],
    queryFn: () => paymentService.getMyPayments({
      page: paymentsPage,
      limit: pageSize,
      businessId: selectedBusinessId || undefined,
    }),
    enabled: !!businesses && businesses.length > 0,
  });

  const subscriptions = subscriptionsData?.data?.subscriptions || [];
  const subscriptionsPagination = subscriptionsData?.data?.pagination;
  const payments = paymentsData?.payments || [];
  const paymentsPagination = paymentsData?.pagination;

  const isLoading = businessesLoading || subscriptionsLoading || paymentsLoading;
  const isRefetching = isRefetchingSubscriptions || isRefetchingPayments;

  const handleBusinessChange = (businessId: string) => {
    setSelectedBusinessId(businessId);
    setSubscriptionsPage(1);
    setPaymentsPage(1);
  };

  const handleRefresh = () => {
    if (activeTab === 'subscriptions') {
      refetchSubscriptions();
    } else {
      refetchPayments();
    }
  };

  // Loading state
  if (isLoading) {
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
          <Text className="text-gray-600 mt-4">Loading transactions...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // No businesses state
  if (!businesses || businesses.length === 0) {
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
        <View className="flex-1 items-center justify-center px-4 pt-6">
          <View className="bg-primary/10 rounded-full p-6 mb-4">
            <Icon name="store-outline" size={48} color="#1c4233" />
          </View>
          <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">
            No businesses found
          </Text>
          <Text className="text-gray-600 mb-6 text-center">
            You need to create a business first to view transactions.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const renderSubscriptions = () => {
    if (subscriptionsLoading) {
      return <SubscriptionSkeleton count={5} />;
    }

    if (subscriptions.length === 0) {
      return (
        <View className="px-4 items-center pb-8">
          <View className="bg-white rounded-2xl p-8 items-center w-full">
            <Icon name="credit-card-outline" size={48} color="#9ca3af" />
            <Text className="text-xl font-semibold text-gray-900 mb-2 mt-4">
              No subscriptions found
            </Text>
            <Text className="text-gray-600 text-center">
              {selectedBusinessId 
                ? 'No subscriptions for this business.'
                : 'You don\'t have any subscriptions yet.'}
            </Text>
          </View>
        </View>
      );
    }

    return (
      <View className="px-4">
        {subscriptions.map((subscription) => (
          <SubscriptionCard
            key={subscription.id}
            subscription={subscription}
            currency={currency}
          />
        ))}
      </View>
    );
  };

  const renderPayments = () => {
    if (paymentsLoading) {
      return <PaymentSkeleton count={5} />;
    }

    if (payments.length === 0) {
      return (
        <View className="px-4 items-center pb-8">
          <View className="bg-white rounded-2xl p-8 items-center w-full">
            <Icon name="receipt-outline" size={48} color="#9ca3af" />
            <Text className="text-xl font-semibold text-gray-900 mb-2 mt-4">
              No payments found
            </Text>
            <Text className="text-gray-600 text-center">
              {selectedBusinessId 
                ? 'No payments for this business.'
                : 'You don\'t have any payments yet.'}
            </Text>
          </View>
        </View>
      );
    }

    return (
      <View className="px-4">
        {payments.map((payment) => (
          <PaymentCard
            key={payment.id}
            payment={payment}
            currency={currency}
          />
        ))}
      </View>
    );
  };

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

      <View className="flex-1">
        {/* Header */}
        <View className="px-4 pt-6 pb-4">
          <Text className="text-2xl font-bold text-gray-900 mb-1">
            Transactions & Billing
          </Text>
          <Text className="text-sm text-gray-500">
            Manage subscriptions and payments for your businesses
          </Text>
        </View>

        {/* Tabs */}
        <View className="bg-white rounded-lg border border-gray-200 mx-4 mb-4 overflow-hidden">
          <View className="flex-row border-b border-gray-200">
            <TouchableOpacity
              onPress={() => setActiveTab('subscriptions')}
              className={`flex-1 py-4 border-b-2 items-center justify-center ${
                activeTab === 'subscriptions'
                  ? 'border-[#1c4233]'
                  : 'border-transparent'
              }`}
            >
              <View className="flex-row items-center">
                <Icon 
                  name="credit-card" 
                  size={16} 
                  color={activeTab === 'subscriptions' ? '#1c4233' : '#6b7280'} 
                />
                <Text 
                  className={`ml-2 text-sm font-medium ${
                    activeTab === 'subscriptions' ? 'text-[#1c4233]' : 'text-gray-500'
                  }`}
                >
                  Subscriptions
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveTab('payments')}
              className={`flex-1 py-4 border-b-2 items-center justify-center ${
                activeTab === 'payments'
                  ? 'border-[#1c4233]'
                  : 'border-transparent'
              }`}
            >
              <View className="flex-row items-center">
                <Icon 
                  name="receipt" 
                  size={16} 
                  color={activeTab === 'payments' ? '#1c4233' : '#6b7280'} 
                />
                <Text 
                  className={`ml-2 text-sm font-medium ${
                    activeTab === 'payments' ? 'text-[#1c4233]' : 'text-gray-500'
                  }`}
                >
                  Payments
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Filters */}
        <View className="px-4 mb-4">
          <TransactionFilters
            businesses={businesses}
            selectedBusinessId={selectedBusinessId}
            onBusinessChange={handleBusinessChange}
          />
        </View>

        {/* Content */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={handleRefresh}
              colors={['#1c4233']}
            />
          }
        >
          {activeTab === 'subscriptions' ? renderSubscriptions() : renderPayments()}
          
          {/* Pagination */}
          {((activeTab === 'subscriptions' && subscriptionsPagination && subscriptionsPagination.totalPages > 1) ||
            (activeTab === 'payments' && paymentsPagination && paymentsPagination.pages > 1)) && (
            <View className="px-4 py-4 flex-row items-center justify-between border-t border-gray-200 mt-4">
              <Text className="text-sm text-gray-600">
                {activeTab === 'subscriptions'
                  ? `Page ${(subscriptionsPagination?.page ?? 1)} of ${(subscriptionsPagination?.totalPages ?? 1)}`
                  : `Page ${(paymentsPagination?.page ?? 1)} of ${(paymentsPagination?.pages ?? 1)}`}
              </Text>
              <View className="flex-row gap-2">
                <TouchableOpacity
                  onPress={() => {
                    if (activeTab === 'subscriptions') {
                      setSubscriptionsPage(p => Math.max(1, p - 1));
                    } else {
                      setPaymentsPage(p => Math.max(1, p - 1));
                    }
                  }}
                  disabled={
                    activeTab === 'subscriptions'
                      ? (subscriptionsPagination?.page ?? 1) === 1
                      : (paymentsPagination?.page ?? 1) === 1
                  }
                  className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
                >
                  <Text className="text-sm font-medium text-gray-700">Previous</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    if (activeTab === 'subscriptions') {
                      setSubscriptionsPage(p => Math.min(subscriptionsPagination?.totalPages || 1, p + 1));
                    } else {
                      setPaymentsPage(p => Math.min(paymentsPagination?.pages || 1, p + 1));
                    }
                  }}
                  disabled={
                    activeTab === 'subscriptions'
                      ? (subscriptionsPagination?.page ?? 1) >= (subscriptionsPagination?.totalPages ?? 1)
                      : (paymentsPagination?.page ?? 1) >= (paymentsPagination?.pages ?? 1)
                  }
                  className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
                >
                  <Text className="text-sm font-medium text-gray-700">Next</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default TransactionScreen;


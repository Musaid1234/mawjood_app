import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { View, ScrollView, RefreshControl, TouchableOpacity, StatusBar, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../components/common/Text';
import Toast from 'react-native-toast-message';
import { adminService, Payment, BusinessSubscription } from '../services/admin.service';
import { subscriptionService, SubscriptionPlan } from '../services/subscription.service';
import TransactionStatsCards from '../components/admin/transactions/TransactionStatsCards';
import TransactionTabs from '../components/admin/transactions/TransactionTabs';
import PaymentCard from '../components/admin/transactions/PaymentCard';
import PaymentFilters from '../components/admin/transactions/PaymentFilters';
import SubscriptionCard from '../components/admin/transactions/SubscriptionCard';
import SubscriptionFilters from '../components/admin/transactions/SubscriptionFilters';
import AssignSponsorModal from '../components/admin/transactions/AssignSponsorModal';
import { format } from 'date-fns';

type TabType = 'payments' | 'subscriptions';

export default function AdminTransactionScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabType>('subscriptions');
  const [currentPaymentPage, setCurrentPaymentPage] = useState(1);
  const [currentSubscriptionPage, setCurrentSubscriptionPage] = useState(1);
  const [paymentSearchInput, setPaymentSearchInput] = useState('');
  const [subscriptionSearchInput, setSubscriptionSearchInput] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all');
  const [subscriptionStatusFilter, setSubscriptionStatusFilter] = useState('all');
  const [subscriptionPlanFilter, setSubscriptionPlanFilter] = useState('all');
  const [paymentStartDate, setPaymentStartDate] = useState<Date | undefined>();
  const [paymentEndDate, setPaymentEndDate] = useState<Date | undefined>();
  const [subscriptionStartDate, setSubscriptionStartDate] = useState<Date | undefined>();
  const [subscriptionEndDate, setSubscriptionEndDate] = useState<Date | undefined>();
  const [isAssignSponsorOpen, setIsAssignSponsorOpen] = useState(false);
  const limit = 10;

  // Fetch subscription plans
  const { data: plansData } = useQuery({
    queryKey: ['subscription-plans', 'all'],
    queryFn: async () => {
      const response = await subscriptionService.getSubscriptionPlans({
        page: 1,
        limit: 1000,
        includeSponsor: 'true',
      });
      return response.data.plans || [];
    },
  });

  const plans = plansData || [];

  // Fetch payments stats (total count) - separate query for stats
  const {
    data: paymentsStatsResponse,
  } = useQuery<{
    data: {
      payments: Payment[];
      pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
    };
  }>({
    queryKey: ['adminPaymentsStats'],
    queryFn: () => adminService.getAllPayments({
      page: 1,
      limit: 1, // Just need the total count
    }),
    staleTime: 30000, // Cache for 30 seconds
  });

  // Fetch payments - always enabled to get stats
  const {
    data: paymentsResponse,
    isLoading: paymentsLoading,
    isRefetching: paymentsRefetching,
    refetch: refetchPayments,
    error: paymentsError,
  } = useQuery({
    queryKey: ['adminPayments', currentPaymentPage, paymentStatusFilter, paymentStartDate, paymentEndDate],
    queryFn: async () => {
      try {
        const response = await adminService.getAllPayments({
          page: currentPaymentPage,
          limit,
          status: paymentStatusFilter !== 'all' ? paymentStatusFilter : undefined,
          startDate: paymentStartDate ? format(paymentStartDate, 'yyyy-MM-dd') : undefined,
          endDate: paymentEndDate ? format(paymentEndDate, 'yyyy-MM-dd') : undefined,
        });
        return response;
      } catch (error: any) {
        console.error('Error fetching payments:', error);
        Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to fetch payments' });
        throw error;
      }
    },
    placeholderData: (previousData) => previousData,
    enabled: true, // Always enabled to fetch data
  });

  const payments = paymentsResponse?.data?.payments || [];
  const paymentPagination = paymentsResponse?.data?.pagination;

  // Filter payments client-side (search)
  const filteredPayments = useMemo(() => {
    if (!paymentSearchInput.trim()) return payments;
    const searchLower = paymentSearchInput.toLowerCase();
    return payments.filter((payment: Payment) =>
      payment.business?.name?.toLowerCase().includes(searchLower) ||
      payment.user?.email?.toLowerCase().includes(searchLower) ||
      payment.transactionId?.toLowerCase().includes(searchLower) ||
      `${payment.user?.firstName} ${payment.user?.lastName}`.toLowerCase().includes(searchLower)
    );
  }, [payments, paymentSearchInput]);

  // Fetch subscriptions stats (total count) - separate query for stats
  const {
    data: subscriptionsStatsResponse,
  } = useQuery<{
    data: {
      subscriptions: BusinessSubscription[];
      pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
    };
  }>({
    queryKey: ['adminSubscriptionsStats'],
    queryFn: () => adminService.getAllSubscriptions({
      page: 1,
      limit: 1, // Just need the total count
    }),
    staleTime: 30000, // Cache for 30 seconds
  });

  // Fetch subscriptions - always enabled to get stats
  const {
    data: subscriptionsResponse,
    isLoading: subscriptionsLoading,
    isRefetching: subscriptionsRefetching,
    refetch: refetchSubscriptions,
    error: subscriptionsError,
  } = useQuery({
    queryKey: [
      'adminSubscriptions',
      currentSubscriptionPage,
      subscriptionStatusFilter,
      subscriptionPlanFilter,
      subscriptionSearchInput,
      subscriptionStartDate,
      subscriptionEndDate,
    ],
    queryFn: async () => {
      try {
        const response = await adminService.getAllSubscriptions({
          page: currentSubscriptionPage,
          limit,
          status: subscriptionStatusFilter !== 'all' ? subscriptionStatusFilter : undefined,
          planId: subscriptionPlanFilter !== 'all' && subscriptionPlanFilter !== 'sponsor' ? subscriptionPlanFilter : undefined,
          search: subscriptionSearchInput || undefined,
          startDate: subscriptionStartDate ? format(subscriptionStartDate, 'yyyy-MM-dd') : undefined,
          endDate: subscriptionEndDate ? format(subscriptionEndDate, 'yyyy-MM-dd') : undefined,
        });
        return response;
      } catch (error: any) {
        console.error('Error fetching subscriptions:', error);
        Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to fetch subscriptions' });
        throw error;
      }
    },
    placeholderData: (previousData) => previousData,
    enabled: true, // Always enabled to fetch data
  });

  const subscriptions = subscriptionsResponse?.data?.subscriptions || [];
  const subscriptionPagination = subscriptionsResponse?.data?.pagination;

  // Filter subscriptions client-side (plan filter for sponsor)
  const filteredSubscriptions = useMemo(() => {
    let filtered = [...subscriptions];
    if (subscriptionPlanFilter === 'sponsor') {
      filtered = filtered.filter((sub: BusinessSubscription) => sub.plan?.isSponsorPlan === true);
    }
    return filtered;
  }, [subscriptions, subscriptionPlanFilter]);

  // Calculate stats - use pagination total from stats query or current query
  const stats = useMemo(() => {
    return {
      totalPayments: (paymentsStatsResponse as any)?.data?.pagination?.total || paymentPagination?.total || 0,
      totalSubscriptions: (subscriptionsStatsResponse as any)?.data?.pagination?.total || subscriptionPagination?.total || 0,
    };
  }, [(paymentsStatsResponse as any)?.data?.pagination?.total, paymentPagination?.total, (subscriptionsStatsResponse as any)?.data?.pagination?.total, subscriptionPagination?.total]);

  const onRefresh = useCallback(async () => {
    // Always refetch both to update stats
    await Promise.all([
      refetchPayments(),
      refetchSubscriptions(),
      queryClient.invalidateQueries({ queryKey: ['adminPaymentsStats'] }),
      queryClient.invalidateQueries({ queryKey: ['adminSubscriptionsStats'] }),
    ]);
  }, [refetchPayments, refetchSubscriptions, queryClient]);

  useEffect(() => {
    if (activeTab === 'payments') {
      setCurrentPaymentPage(1);
    } else {
      setCurrentSubscriptionPage(1);
    }
  }, [paymentSearchInput, paymentStatusFilter, paymentStartDate, paymentEndDate, subscriptionSearchInput, subscriptionStatusFilter, subscriptionPlanFilter, subscriptionStartDate, subscriptionEndDate, activeTab]);

  const isLoading = activeTab === 'payments' ? paymentsLoading : subscriptionsLoading;
  const isRefetching = activeTab === 'payments' ? paymentsRefetching : subscriptionsRefetching;

  if (isLoading && (payments.length === 0 && subscriptions.length === 0)) {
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
              <Text className="text-2xl font-bold text-gray-900 mb-1">Transactions Management</Text>
              <Text className="text-sm text-gray-600">
                Manage all payments and subscriptions
              </Text>
            </View>
            {activeTab === 'subscriptions' && (
              <TouchableOpacity
                onPress={() => setIsAssignSponsorOpen(true)}
                className="bg-amber-500 rounded-lg px-4 py-2 flex-row items-center"
              >
                <Icon name="account-plus" size={18} color="white" />
                <Text className="text-white font-medium ml-2">Assign Sponsor</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Stats Cards */}
        {/* <View className="px-4 pb-4">
          <TransactionStatsCards {...stats} />
        </View> */}

        {/* Tabs */}
        <View className="px-4 pb-4">
          <TransactionTabs activeTab={activeTab} onTabChange={setActiveTab} />
        </View>

        {/* Content */}
        {activeTab === 'payments' ? (
          <>
            {/* Payment Filters */}
            <View className="px-4 pb-4">
              <PaymentFilters
                searchValue={paymentSearchInput}
                onSearchChange={setPaymentSearchInput}
                statusFilter={paymentStatusFilter}
                onStatusFilterChange={setPaymentStatusFilter}
                startDate={paymentStartDate}
                onStartDateChange={setPaymentStartDate}
                endDate={paymentEndDate}
                onEndDateChange={setPaymentEndDate}
              />
            </View>

            {/* Payments List */}
            {paymentsLoading ? (
              <View className="flex-1 items-center justify-center py-12">
                <ActivityIndicator size="large" color="#1c4233" />
              </View>
            ) : filteredPayments.length > 0 ? (
              <View className="px-4">
                {filteredPayments.map((payment: Payment) => (
                  <PaymentCard key={payment.id} payment={payment} />
                ))}
              </View>
            ) : (
              <View className="flex-1 items-center justify-center px-4 py-12">
                <Icon name="receipt-outline" size={64} color="#d1d5db" />
                <Text className="text-xl font-bold text-gray-900 mt-4 text-center">
                  No Payments Found
                </Text>
                <Text className="text-sm text-gray-600 mt-2 text-center">
                  Try adjusting your search or filter criteria.
                </Text>
              </View>
            )}

            {/* Pagination */}
            {paymentPagination && paymentPagination.totalPages > 1 && (
              <View className="px-4 py-4 flex-row items-center justify-between">
                <Text className="text-sm text-gray-600">
                  Page {paymentPagination.page} of {paymentPagination.totalPages}
                </Text>
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => setCurrentPaymentPage(p => Math.max(1, p - 1))}
                    disabled={paymentPagination.page === 1 || paymentsLoading}
                    className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
                  >
                    <Text className="text-sm font-medium text-gray-700">Previous</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setCurrentPaymentPage(p => Math.min(paymentPagination.totalPages, p + 1))}
                    disabled={paymentPagination.page >= paymentPagination.totalPages || paymentsLoading}
                    className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
                  >
                    <Text className="text-sm font-medium text-gray-700">Next</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </>
        ) : (
          <>
            {/* Subscription Filters */}
            <View className="px-4 pb-4">
              <SubscriptionFilters
                searchValue={subscriptionSearchInput}
                onSearchChange={setSubscriptionSearchInput}
                statusFilter={subscriptionStatusFilter}
                onStatusFilterChange={setSubscriptionStatusFilter}
                planFilter={subscriptionPlanFilter}
                onPlanFilterChange={setSubscriptionPlanFilter}
                plans={plans}
                startDate={subscriptionStartDate}
                onStartDateChange={setSubscriptionStartDate}
                endDate={subscriptionEndDate}
                onEndDateChange={setSubscriptionEndDate}
              />
            </View>

            {/* Subscriptions List */}
            {subscriptionsLoading && subscriptions.length === 0 ? (
              <View className="flex-1 items-center justify-center py-12">
                <ActivityIndicator size="large" color="#1c4233" />
              </View>
            ) : filteredSubscriptions.length > 0 ? (
              <View className="px-4">
                {filteredSubscriptions.map((subscription) => (
                  <SubscriptionCard key={subscription.id} subscription={subscription} />
                ))}
              </View>
            ) : (
              <View className="flex-1 items-center justify-center px-4 py-12">
                <Icon name="credit-card-outline" size={64} color="#d1d5db" />
                <Text className="text-xl font-bold text-gray-900 mt-4 text-center">
                  No Subscriptions Found
                </Text>
                <Text className="text-sm text-gray-600 mt-2 text-center">
                  {subscriptionSearchInput || subscriptionStatusFilter !== 'all' || subscriptionPlanFilter !== 'all' || subscriptionStartDate || subscriptionEndDate
                    ? 'Try adjusting your search or filter criteria.'
                    : 'No subscriptions available yet.'}
                </Text>
              </View>
            )}

            {/* Pagination */}
            {subscriptionPagination && subscriptionPagination.totalPages > 1 && (
              <View className="px-4 py-4 flex-row items-center justify-between">
                <Text className="text-sm text-gray-600">
                  Page {subscriptionPagination.page} of {subscriptionPagination.totalPages}
                </Text>
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => setCurrentSubscriptionPage(p => Math.max(1, p - 1))}
                    disabled={subscriptionPagination.page === 1 || subscriptionsLoading}
                    className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
                  >
                    <Text className="text-sm font-medium text-gray-700">Previous</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setCurrentSubscriptionPage(p => Math.min(subscriptionPagination.totalPages, p + 1))}
                    disabled={subscriptionPagination.page >= subscriptionPagination.totalPages || subscriptionsLoading}
                    className="bg-white border border-gray-200 px-4 py-2 rounded-lg"
                  >
                    <Text className="text-sm font-medium text-gray-700">Next</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Assign Sponsor Modal */}
      <AssignSponsorModal
        visible={isAssignSponsorOpen}
        onClose={() => setIsAssignSponsorOpen(false)}
        onSuccess={() => {
          refetchSubscriptions();
        }}
      />
    </SafeAreaView>
  );
}


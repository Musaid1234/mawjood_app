import React, { useState } from 'react';
import { View, ScrollView, RefreshControl, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { notificationService, Notification } from '../services/notification.service';
import { NotificationHeader } from '../components/notifications/NotificationHeader';
import { NotificationCard } from '../components/notifications/NotificationCard';
import { Text } from '../components/common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-message';

type NotificationScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Notifications'>;

const NotificationScreen = () => {
  const navigation = useNavigation<NotificationScreenNavigationProp>();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const limit = 20;

  const {
    data: notificationsData,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['notifications', page],
    queryFn: () => notificationService.getNotifications(page, limit),
  });

  const markAsReadMutation = useMutation({
    mutationFn: (notificationId: string) => notificationService.markAsRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onSuccess: () => {
      Toast.show({
        type: 'success',
        text1: 'All notifications marked as read',
      });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
    },
    onError: () => {
      Toast.show({
        type: 'error',
        text1: 'Failed to mark notifications as read',
      });
    },
  });

  const deleteNotificationMutation = useMutation({
    mutationFn: (notificationId: string) => notificationService.deleteNotification(notificationId),
    onSuccess: () => {
      Toast.show({
        type: 'success',
        text1: 'Notification deleted',
      });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
      
      // Reset to page 1 if current page becomes empty
      if (notificationsData && notificationsData.notifications.length === 1 && page > 1) {
        setPage(1);
      }
    },
    onError: () => {
      Toast.show({
        type: 'error',
        text1: 'Failed to delete notification',
      });
    },
  });

  const handleMarkAsRead = (notificationId: string) => {
    markAsReadMutation.mutate(notificationId);
  };

  const handleDelete = (notificationId: string) => {
    deleteNotificationMutation.mutate(notificationId);
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const handleRefresh = () => {
    refetch();
  };

  const notifications = notificationsData?.notifications || [];
  const unreadCount = notificationsData?.unreadCount || 0;
  const pagination = notificationsData?.pagination;

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      {/* Header */}
      <View className="bg-white">
        <View className="flex-row items-center px-4 py-3 border-b border-gray-200">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{ marginRight: 12 }}
          >
            <Icon name="arrow-left" size={24} color="#1a1a1a" />
          </TouchableOpacity>
          <NotificationHeader
            unreadCount={unreadCount}
            onMarkAllAsRead={handleMarkAllAsRead}
            markingAllAsRead={markAllAsReadMutation.isPending}
            hasNotifications={notifications.length > 0}
          />
        </View>
      </View>

      {/* Content */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1c4233" />
          <Text variant="bodyMedium" style={styles.loadingText}>
            Loading notifications...
          </Text>
        </View>
      ) : notifications.length > 0 ? (
        <ScrollView
          className="flex-1"
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={handleRefresh}
              colors={['#1c4233']}
            />
          }
        >
          {notifications.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onMarkAsRead={handleMarkAsRead}
              onDelete={handleDelete}
              markingAsRead={markAsReadMutation.isPending}
              deleting={deleteNotificationMutation.isPending}
            />
          ))}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <View style={styles.pagination}>
              <Text variant="bodySmall" style={styles.paginationText}>
                Showing {(page - 1) * limit + 1} to {Math.min(page * limit, pagination.total)} of{' '}
                {pagination.total} notifications
              </Text>
              <View style={styles.paginationButtons}>
                <Icon
                  name="chevron-left"
                  size={24}
                  color={page === 1 ? '#cccccc' : '#1c4233'}
                  onPress={() => page > 1 && setPage(page - 1)}
                  style={page === 1 && styles.disabledButton}
                />
                <Text variant="bodySmall" style={styles.pageText}>
                  Page {page} of {pagination.totalPages}
                </Text>
                <Icon
                  name="chevron-right"
                  size={24}
                  color={page >= pagination.totalPages ? '#cccccc' : '#1c4233'}
                  onPress={() => page < pagination.totalPages && setPage(page + 1)}
                  style={page >= pagination.totalPages && styles.disabledButton}
                />
              </View>
            </View>
          )}
        </ScrollView>
      ) : (
        <View style={styles.emptyContainer}>
          <Icon name="bell-off-outline" size={64} color="#cccccc" />
          <Text variant="titleMedium" style={styles.emptyTitle}>
            No notifications yet
          </Text>
          <Text variant="bodySmall" style={styles.emptyText}>
            You'll be notified about important updates here
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    color: '#666666',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyTitle: {
    marginTop: 16,
    color: '#666666',
    fontWeight: '600',
  },
  emptyText: {
    marginTop: 8,
    color: '#999999',
    textAlign: 'center',
  },
  pagination: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    alignItems: 'center',
  },
  paginationText: {
    color: '#666666',
    marginBottom: 12,
    textAlign: 'center',
  },
  paginationButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  pageText: {
    color: '#666666',
    minWidth: 80,
    textAlign: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
});

export default NotificationScreen;


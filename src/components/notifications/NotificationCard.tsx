import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Notification } from '../../services/notification.service';
import { formatDistanceToNow } from 'date-fns';

interface NotificationCardProps {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
  markingAsRead?: boolean;
  deleting?: boolean;
}

export const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  onMarkAsRead,
  onDelete,
  markingAsRead = false,
  deleting = false,
}) => {
  return (
    <View
      style={[
        styles.container,
        !notification.isRead && styles.unreadContainer,
      ]}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text variant="titleSmall" style={styles.title}>
            {notification.title}
          </Text>
          {!notification.isRead && <View style={styles.unreadDot} />}
        </View>
        
        <Text variant="bodySmall" style={styles.message}>
          {notification.message}
        </Text>
        
        <View style={styles.footer}>
          <Text variant="bodySmall" style={styles.time}>
            {formatDistanceToNow(new Date(notification.createdAt), {
              addSuffix: true,
            })}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        {!notification.isRead && (
          <TouchableOpacity
            onPress={() => onMarkAsRead(notification.id)}
            disabled={markingAsRead}
            style={styles.actionButton}
          >
            <Icon name="check-circle-outline" size={20} color="#666666" />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={() => onDelete(notification.id)}
          disabled={deleting}
          style={styles.actionButton}
        >
          <Icon name="delete-outline" size={20} color="#ef4444" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  unreadContainer: {
    backgroundColor: '#f0f9ff',
    borderColor: '#1c4233',
    borderWidth: 1.5,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontWeight: '600',
    color: '#1a1a1a',
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1c4233',
    marginLeft: 8,
  },
  message: {
    color: '#666666',
    marginBottom: 8,
    lineHeight: 20,
  },
  footer: {
    marginTop: 4,
  },
  time: {
    color: '#999999',
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
  },
});


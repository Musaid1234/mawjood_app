import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface NotificationHeaderProps {
  unreadCount: number;
  onMarkAllAsRead: () => void;
  markingAllAsRead?: boolean;
  hasNotifications: boolean;
}

export const NotificationHeader: React.FC<NotificationHeaderProps> = ({
  unreadCount,
  onMarkAllAsRead,
  markingAllAsRead = false,
  hasNotifications,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <Icon name="bell" size={24} color="#1c4233" />
        <View style={styles.titleText}>
          <Text variant="titleLarge" style={styles.title}>
            Notifications
          </Text>
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
      
      {hasNotifications && unreadCount > 0 && (
        <TouchableOpacity
          onPress={onMarkAllAsRead}
          disabled={markingAllAsRead}
          style={styles.markAllButton}
        >
          <Icon name="check-all" size={18} color="#1c4233" />
          <Text variant="bodySmall" style={styles.markAllText}>
            Mark all read
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  titleText: {
    marginLeft: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  badge: {
    backgroundColor: '#1c4233',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
    minWidth: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  markAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#f0f9ff',
  },
  markAllText: {
    color: '#1c4233',
    fontWeight: '500',
    marginLeft: 4,
  },
});


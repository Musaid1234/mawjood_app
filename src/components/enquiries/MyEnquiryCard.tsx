import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Enquiry, EnquiryStatus } from '../../services/enquiry.service';
import { formatDistanceToNow, format } from 'date-fns';

interface MyEnquiryCardProps {
  enquiry: Enquiry;
  onPress: (enquiry: Enquiry) => void;
}

const statusColors: Record<EnquiryStatus, { bg: string; text: string }> = {
  OPEN: { bg: '#dbeafe', text: '#1e40af' },
  IN_PROGRESS: { bg: '#fef3c7', text: '#92400e' },
  CLOSED: { bg: '#d1fae5', text: '#065f46' },
  REJECTED: { bg: '#fee2e2', text: '#991b1b' },
};

const statusIcons: Record<EnquiryStatus, string> = {
  OPEN: 'alert-circle',
  IN_PROGRESS: 'clock-outline',
  CLOSED: 'check-circle',
  REJECTED: 'close-circle',
};

export const MyEnquiryCard: React.FC<MyEnquiryCardProps> = ({ enquiry, onPress }) => {
  const hasResponse = !!enquiry.response;
  const StatusIcon = statusIcons[enquiry.status];

  return (
    <TouchableOpacity
      style={[
        styles.container,
        hasResponse && styles.hasResponseContainer,
      ]}
      onPress={() => onPress(enquiry)}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text variant="titleMedium" style={styles.businessName} numberOfLines={1}>
              {enquiry.business?.name || 'Business'}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: statusColors[enquiry.status].bg }]}>
              <Icon name={StatusIcon} size={14} color={statusColors[enquiry.status].text} />
              <Text style={[styles.statusText, { color: statusColors[enquiry.status].text }]}>
                {enquiry.status.replace('_', ' ')}
              </Text>
            </View>
            {hasResponse && (
              <View style={styles.responseBadge}>
                <Text style={styles.responseBadgeText}>Response Received</Text>
              </View>
            )}
          </View>
        </View>
        
        <Text variant="bodySmall" style={styles.message} numberOfLines={2}>
          {enquiry.message}
        </Text>
        
        <View style={styles.footer}>
          <Text variant="labelSmall" style={styles.date}>
            {format(new Date(enquiry.createdAt), 'MMM dd, yyyy')}
          </Text>
          {hasResponse && enquiry.responseDate && (
            <Text variant="labelSmall" style={styles.responseDate}>
              Response: {format(new Date(enquiry.responseDate), 'MMM dd, yyyy')}
            </Text>
          )}
        </View>
      </View>
      
      <View style={styles.actionButton}>
        <Text variant="bodySmall" style={styles.actionButtonText}>View Details</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 12,
  },
  hasResponseContainer: {
    backgroundColor: '#f0f9ff',
    borderColor: '#bfdbfe',
  },
  content: {
    flex: 1,
  },
  header: {
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  businessName: {
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginRight: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  responseBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  responseBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#166534',
  },
  message: {
    color: '#374151',
    marginBottom: 8,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 16,
  },
  date: {
    color: '#6b7280',
  },
  responseDate: {
    color: '#059669',
    fontWeight: '500',
  },
  actionButton: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#1c4233',
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});


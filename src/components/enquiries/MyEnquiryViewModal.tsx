import React from 'react';
import { View, TouchableOpacity, ScrollView, Modal, StyleSheet, Dimensions } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Enquiry, EnquiryStatus } from '../../services/enquiry.service';
import { format } from 'date-fns';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface MyEnquiryViewModalProps {
  visible: boolean;
  enquiry: Enquiry | null;
  onClose: () => void;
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

export const MyEnquiryViewModal: React.FC<MyEnquiryViewModalProps> = ({
  visible,
  enquiry,
  onClose,
}) => {
  if (!enquiry) return null;

  const status = statusColors[enquiry.status];
  const StatusIcon = statusIcons[enquiry.status];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50">
        <View
          className="bg-white rounded-t-3xl"
          style={styles.modalContainer}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text variant="titleLarge" style={styles.headerTitle}>
              Enquiry Details
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Icon name="close" size={24} color="#1a1a1a" />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Business */}
            <View style={styles.section}>
              <Text variant="labelMedium" style={styles.label}>
                Business
              </Text>
              <Text variant="bodyMedium" style={styles.value}>
                {enquiry.business?.name || 'N/A'}
              </Text>
            </View>

            {/* Status */}
            <View style={styles.section}>
              <Text variant="labelMedium" style={styles.label}>
                Status
              </Text>
              <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                <Icon name={StatusIcon} size={16} color={status.text} />
                <Text style={[styles.statusText, { color: status.text }]}>
                  {enquiry.status.replace('_', ' ')}
                </Text>
              </View>
            </View>

            {/* Your Message */}
            <View style={styles.section}>
              <Text variant="labelMedium" style={styles.label}>
                Your Message
              </Text>
              <Text variant="bodyMedium" style={styles.messageText}>
                {enquiry.message || 'No message provided'}
              </Text>
            </View>

            {/* Response */}
            {enquiry.response ? (
              <View style={[styles.section, styles.responseSection]}>
                <View style={styles.responseHeader}>
                  <Icon name="check-circle" size={16} color="#059669" />
                  <Text variant="labelMedium" style={styles.responseLabel}>
                    Response from Business
                  </Text>
                  {enquiry.responseDate && (
                    <Text variant="labelSmall" style={styles.responseDate}>
                      ({format(new Date(enquiry.responseDate), 'MMM dd, yyyy hh:mm a')})
                    </Text>
                  )}
                </View>
                <Text variant="bodyMedium" style={styles.responseText}>
                  {enquiry.response}
                </Text>
              </View>
            ) : (
              <View style={[styles.section, styles.noResponseSection]}>
                <Text variant="bodySmall" style={styles.noResponseText}>
                  No response yet. The business owner will respond soon.
                </Text>
              </View>
            )}

            {/* Date */}
            <View style={styles.section}>
              <Text variant="labelSmall" style={styles.dateText}>
                Submitted on {format(new Date(enquiry.createdAt), 'MMM dd, yyyy hh:mm a')}
              </Text>
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity onPress={onClose} style={styles.closeFooterButton}>
              <Text variant="bodyMedium" style={styles.closeFooterButtonText}>
                Close
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    maxHeight: SCREEN_HEIGHT * 0.85,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  section: {
    marginBottom: 16,
  },
  label: {
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  value: {
    color: '#1a1a1a',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
    gap: 6,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  messageText: {
    color: '#1a1a1a',
    lineHeight: 20,
  },
  responseSection: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 12,
    padding: 16,
  },
  responseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  responseLabel: {
    fontWeight: '600',
    color: '#065f46',
    flex: 1,
  },
  responseDate: {
    color: '#047857',
  },
  responseText: {
    color: '#1a1a1a',
    lineHeight: 20,
  },
  noResponseSection: {
    backgroundColor: '#fefce8',
    borderWidth: 1,
    borderColor: '#fde047',
    borderRadius: 12,
    padding: 16,
  },
  noResponseText: {
    color: '#854d0e',
  },
  dateText: {
    color: '#6b7280',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  closeFooterButton: {
    backgroundColor: '#1c4233',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeFooterButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});


import React from 'react';
import { View, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { EnquiryStatus } from '../../services/enquiry.service';

interface MyEnquiryHeaderProps {
  selectedStatus: EnquiryStatus | 'all';
  onStatusChange: (status: EnquiryStatus | 'all') => void;
}

const statusIcons: Record<EnquiryStatus, string> = {
  OPEN: 'alert-circle',
  IN_PROGRESS: 'clock-outline',
  CLOSED: 'check-circle',
  REJECTED: 'close-circle',
};

export const MyEnquiryHeader: React.FC<MyEnquiryHeaderProps> = ({
  selectedStatus,
  onStatusChange,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <Icon name="message-text-outline" size={24} color="#1c4233" />
        <Text variant="titleLarge" style={styles.title}>
          My Enquiries
        </Text>
      </View>
      
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersContainer}
      >
        <TouchableOpacity
          style={[
            styles.filterButton,
            selectedStatus === 'all' && styles.filterButtonActive,
          ]}
          onPress={() => onStatusChange('all')}
        >
          <Text
            style={[
              styles.filterButtonText,
              selectedStatus === 'all' && styles.filterButtonTextActive,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>
        
        {Object.values(EnquiryStatus).map((status) => {
          const StatusIcon = statusIcons[status];
          return (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterButton,
                selectedStatus === status && styles.filterButtonActive,
              ]}
              onPress={() => onStatusChange(status)}
            >
              <Icon
                name={StatusIcon}
                size={16}
                color={selectedStatus === status ? '#ffffff' : '#374151'}
              />
              <Text
                style={[
                  styles.filterButtonText,
                  selectedStatus === status && styles.filterButtonTextActive,
                ]}
              >
                {status.replace('_', ' ')}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginLeft: 12,
  },
  filtersContainer: {
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    gap: 6,
  },
  filterButtonActive: {
    backgroundColor: '#1c4233',
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#374151',
  },
  filterButtonTextActive: {
    color: '#ffffff',
  },
});


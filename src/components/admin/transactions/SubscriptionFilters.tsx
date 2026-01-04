import React from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import CustomPicker from '../users/CustomPicker';
import DatePicker from 'react-native-date-picker';
import { format } from 'date-fns';
import { SubscriptionPlan } from '../../../services/subscription.service';

interface SubscriptionFiltersProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  planFilter: string;
  onPlanFilterChange: (value: string) => void;
  plans: SubscriptionPlan[];
  startDate?: Date;
  onStartDateChange: (date?: Date) => void;
  endDate?: Date;
  onEndDateChange: (date?: Date) => void;
}

export default function SubscriptionFilters({
  searchValue,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  planFilter,
  onPlanFilterChange,
  plans,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
}: SubscriptionFiltersProps) {
  const [showStartDatePicker, setShowStartDatePicker] = React.useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = React.useState(false);

  const planItems = [
    { label: 'All Plans', value: 'all' },
    { label: 'Sponsor Plan', value: 'sponsor' },
    ...plans.map((plan) => ({
      label: plan.name,
      value: plan.id,
    })),
  ];

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      <View className="relative mb-3">
        <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
          <Icon name="magnify" size={20} color="#9ca3af" />
        </View>
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-gray-900"
          placeholder="Search by business or plan name..."
          placeholderTextColor="#9ca3af"
          value={searchValue}
          onChangeText={onSearchChange}
        />
      </View>

      <View className="flex-row flex-wrap gap-2">
        <View className="flex-1 min-w-[140px]">
          <CustomPicker
            value={statusFilter || 'all'}
            onValueChange={onStatusFilterChange}
            placeholder="All Statuses"
            items={[
              { label: 'All Statuses', value: 'all' },
              { label: 'Active', value: 'ACTIVE' },
              { label: 'Pending', value: 'PENDING' },
              { label: 'Cancelled', value: 'CANCELLED' },
              { label: 'Expired', value: 'EXPIRED' },
              { label: 'Failed', value: 'FAILED' },
            ]}
          />
        </View>

        <View className="flex-1 min-w-[140px]">
          <CustomPicker
            value={planFilter || 'all'}
            onValueChange={onPlanFilterChange}
            placeholder="All Plans"
            items={planItems}
          />
        </View>

        <TouchableOpacity
          onPress={() => setShowStartDatePicker(true)}
          className="flex-1 min-w-[140px] border border-gray-200 rounded-lg px-3 py-3 flex-row items-center justify-between bg-gray-50"
        >
          <View className="flex-row items-center gap-2">
            <Icon name="calendar-start" size={16} color="#6b7280" />
            <Text className="text-sm text-gray-700">
              {startDate ? format(startDate, 'MMM dd') : 'Start Date'}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setShowEndDatePicker(true)}
          className="flex-1 min-w-[140px] border border-gray-200 rounded-lg px-3 py-3 flex-row items-center justify-between bg-gray-50"
        >
          <View className="flex-row items-center gap-2">
            <Icon name="calendar-end" size={16} color="#6b7280" />
            <Text className="text-sm text-gray-700">
              {endDate ? format(endDate, 'MMM dd') : 'End Date'}
            </Text>
          </View>
        </TouchableOpacity>

        {(startDate || endDate) && (
          <TouchableOpacity
            onPress={() => {
              onStartDateChange(undefined);
              onEndDateChange(undefined);
            }}
            className="border border-gray-200 rounded-lg px-3 py-3 flex-row items-center gap-2"
          >
            <Icon name="close" size={16} color="#6b7280" />
            <Text className="text-sm text-gray-700">Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      <DatePicker
        modal
        open={showStartDatePicker}
        date={startDate || new Date()}
        mode="date"
        onConfirm={(selectedDate) => {
          setShowStartDatePicker(false);
          onStartDateChange(selectedDate);
        }}
        onCancel={() => setShowStartDatePicker(false)}
        minimumDate={new Date(2020, 0, 1)}
        maximumDate={endDate || new Date()}
      />

      <DatePicker
        modal
        open={showEndDatePicker}
        date={endDate || new Date()}
        mode="date"
        onConfirm={(selectedDate) => {
          setShowEndDatePicker(false);
          onEndDateChange(selectedDate);
        }}
        onCancel={() => setShowEndDatePicker(false)}
        minimumDate={startDate || new Date(2020, 0, 1)}
        maximumDate={new Date()}
      />
    </View>
  );
}


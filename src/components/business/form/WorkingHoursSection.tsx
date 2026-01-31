import React, { useState } from 'react';
import { View, TouchableOpacity, Modal, ScrollView, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { BusinessFormData } from '../BusinessForm';
import DatePicker from 'react-native-date-picker';

interface WorkingHoursSectionProps {
  values: BusinessFormData;
  setFieldValue: (field: string, value: any) => void;
}

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
type Day = (typeof DAYS)[number];

const DEFAULT_TIME = { open: '09:00', close: '18:00', isClosed: false };

const WorkingHoursSection: React.FC<WorkingHoursSectionProps> = ({ values, setFieldValue }) => {
  const [timePickerOpen, setTimePickerOpen] = useState<{
    day: Day;
    type: 'open' | 'close';
  } | null>(null);

  const getDayData = (day: Day) => ({
    ...DEFAULT_TIME,
    ...(values.workingHours?.[day] || {}),
  });

  const parseTime = (timeStr: string): Date => {
    const [hour, minute] = timeStr.split(':').map(Number);
    const date = new Date();
    date.setHours(hour || 9, minute || 0, 0, 0);
    return date;
  };

  const formatTime = (date: Date): string => {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const handleTimeChange = (date: Date) => {
    if (timePickerOpen) {
      const formattedTime = formatTime(date);
      const dayData = getDayData(timePickerOpen.day);
      setFieldValue(`workingHours.${timePickerOpen.day}`, {
        ...dayData,
        [timePickerOpen.type]: formattedTime,
      });
    }
  };

  const toggleClosed = (day: Day) => {
    const current = getDayData(day);
    setFieldValue(`workingHours.${day}`, {
      ...current,
      isClosed: !current.isClosed,
    });
  };

  const syncFromDay = (day: Day) => {
    const sourceDay = getDayData(day);
    DAYS.forEach((targetDay) => {
      if (targetDay !== day) {
        setFieldValue(`workingHours.${targetDay}`, sourceDay);
      }
    });
  };

  const openTimePicker = (day: Day, type: 'open' | 'close') => {
    setTimePickerOpen({ day, type });
  };

  const getPickerDate = (): Date => {
    if (!timePickerOpen) return new Date();
    const dayData = getDayData(timePickerOpen.day);
    const timeStr = dayData[timePickerOpen.type];
    return parseTime(timeStr);
  };

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      <View className="mb-4">
        <View className="flex-row items-center gap-3 mb-3">
          <View className="p-2 bg-purple-50 rounded-lg">
            <Icon name="clock-outline" size={20} color="#9333ea" />
          </View>
          <View className="flex-1">
            <Text className="text-xl font-bold text-gray-900">Working Hours</Text>
            <Text className="text-sm text-gray-500">
              Tap on times to set opening and closing hours
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => syncFromDay('monday')}
          className="self-start px-4 py-2 border border-gray-300 rounded-lg bg-white"
          style={{
            borderColor: '#d1d5db',
            backgroundColor: '#fff',
          }}
        >
          <View className="flex-row items-center gap-2">
            <Icon name="content-copy" size={16} color="#4b5563" />
            <Text className="text-sm font-medium text-gray-600">Sync to all</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View className="border border-gray-200 rounded-lg">
        {DAYS.map((day, index) => {
          const dayData = getDayData(day);
          return (
            <View
              key={day}
              style={{
                padding: 12,
                backgroundColor: '#f9fafb',
                borderBottomWidth: index !== DAYS.length - 1 ? 1 : 0,
                borderBottomColor: '#e5e7eb',
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <Text className="text-sm font-semibold capitalize text-gray-900" style={{ minWidth: 90 }}>
                  {day}
                </Text>

                {dayData.isClosed ? (
                  <View className="flex-1 items-center px-4 py-2 border border-dashed border-gray-300 rounded-lg bg-white" style={{ minWidth: 200 }}>
                    <Text className="text-sm text-gray-500">Marked as closed</Text>
                  </View>
                ) : (
                  <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 180, marginRight: 12 }}>
                    <TouchableOpacity
                      onPress={() => openTimePicker(day, 'open')}
                      className="px-3 py-2 border border-gray-300 rounded-lg bg-white"
                      style={{ minWidth: 70 }}
                    >
                      <Text className="text-sm text-gray-700 text-center">{dayData.open}</Text>
                    </TouchableOpacity>
                    <Text className="text-sm text-gray-500">to</Text>
                    <TouchableOpacity
                      onPress={() => openTimePicker(day, 'close')}
                      className="px-3 py-2 border border-gray-300 rounded-lg bg-white"
                      style={{ minWidth: 70 }}
                    >
                      <Text className="text-sm text-gray-700 text-center">{dayData.close}</Text>
                    </TouchableOpacity>
                  </View>
                )}

                <TouchableOpacity
                  onPress={() => toggleClosed(day)}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 6,
                    minWidth: 110,
                    backgroundColor: dayData.isClosed ? '#d1fae5' : '#fee2e2',
                    flexShrink: 0,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '600',
                      color: dayData.isClosed ? '#065f46' : '#991b1b',
                      textAlign: 'center',
                    }}
                  >
                    {dayData.isClosed ? 'Mark open' : 'Mark closed'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </View>

      {/* Time Picker Modal */}
      <DatePicker
        modal
        open={!!timePickerOpen}
        mode="time"
        date={getPickerDate()}
        onConfirm={(date) => {
          handleTimeChange(date);
          setTimePickerOpen(null);
        }}
        onCancel={() => setTimePickerOpen(null)}
      />
    </View>
  );
};

export default WorkingHoursSection;

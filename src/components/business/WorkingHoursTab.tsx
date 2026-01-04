import React from 'react';
import { View } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { WorkingHours } from '../../services/business.service';

interface Props {
  workingHours?: WorkingHours | null;
}

const daysOfWeek = [
  { key: 'sunday', label: 'Sunday' },
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' },
  { key: 'saturday', label: 'Saturday' },
];

const WorkingHoursTab: React.FC<Props> = ({ workingHours }) => {
  if (!workingHours || Object.keys(workingHours).length === 0) {
    return (
      <View className="bg-white rounded-2xl p-8 items-center shadow-sm">
        <Icon name="clock-off" size={64} color="#d1d5db" />
        <Text className="text-gray-500 mt-4 text-center">
          Working hours not available
        </Text>
      </View>
    );
  }

  const getCurrentDay = () => {
    return daysOfWeek[new Date().getDay()].key;
  };

  const currentDay = getCurrentDay();

  const formatTime = (time: string) => {
    try {
      const [hours, minutes] = time.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minutes} ${ampm}`;
    } catch {
      return time;
    }
  };

  return (
    <View className="bg-white rounded-2xl shadow-sm overflow-hidden">
      {daysOfWeek.map((day, index) => {
        const hours = workingHours[day.key];
        const isToday = day.key === currentDay;
        const isClosed = hours?.isClosed || !hours;

        return (
          <View
            key={day.key}
            className={`flex-row items-center justify-between px-5 py-4 ${
              index !== daysOfWeek.length - 1 ? 'border-b border-gray-100' : ''
            } ${isToday ? 'bg-primary-50' : ''}`}
          >
            {/* Day Label */}
            <View className="flex-row items-center gap-3">
              <View className={`w-1 h-8 rounded-full ${isToday ? 'bg-primary' : 'bg-transparent'}`} />
              <View>
                <Text className={`font-semibold ${isToday ? 'text-primary' : 'text-gray-900'}`}>
                  {day.label}
                </Text>
                {isToday && (
                  <Text className="text-xs text-primary font-medium">Today</Text>
                )}
              </View>
            </View>

            {/* Hours or Closed */}
            <View className="flex-row items-center gap-2">
              {isClosed ? (
                <>
                  <Icon name="close-circle" size={16} color="#ef4444" />
                  <Text className="text-red-600 font-semibold">Closed</Text>
                </>
              ) : (
                <>
                  <Icon name="check-circle" size={16} color="#22c55e" />
                  <Text className="text-gray-900 font-medium text-sm">
                    {formatTime(hours.open)} - {formatTime(hours.close)}
                  </Text>
                </>
              )}
            </View>
          </View>
        );
      })}

      {/* Current Status Card */}
      {/* <View className="bg-gray-50 px-5 py-4 border-t border-gray-200">
        <View className="flex-row items-center gap-2">
          {workingHours[currentDay] && !workingHours[currentDay]?.isClosed ? (
            <>
              <View className="w-2 h-2 bg-green-500 rounded-full" />
              <Text className="text-sm font-semibold text-green-700">Open Now</Text>
              <Text className="text-sm text-gray-600 ml-2">
                • Closes at {formatTime(workingHours[currentDay].close)}
              </Text>
            </>
          ) : (
            <>
              <View className="w-2 h-2 bg-red-500 rounded-full" />
              <Text className="text-sm font-semibold text-red-700">Closed Now</Text>
            </>
          )}
        </View>
      </View> */}
    </View>
  );
};

export default WorkingHoursTab;


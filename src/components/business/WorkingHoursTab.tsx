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
      if (!time || typeof time !== 'string') return 'N/A';
      const [hours, minutes] = time.split(':');
      const hour = parseInt(hours, 10);
      if (isNaN(hour) || hour < 0 || hour > 23) return time;
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      const displayMinutes = minutes || '00';
      return `${displayHour}:${displayMinutes} ${ampm}`;
    } catch {
      return time || 'N/A';
    }
  };

  // Check if business is currently open
  const isCurrentlyOpen = () => {
    const todayHours = workingHours[currentDay];
    if (!todayHours || todayHours.isClosed) return false;
    
    try {
      const now = new Date();
      const currentTime = now.getHours() * 60 + now.getMinutes(); // minutes since midnight
      
      const [openHour, openMin] = (todayHours.open || '00:00').split(':').map(Number);
      const [closeHour, closeMin] = (todayHours.close || '00:00').split(':').map(Number);
      
      const openTime = openHour * 60 + openMin;
      const closeTime = closeHour * 60 + closeMin;
      
      // Handle closing time past midnight
      if (closeTime < openTime) {
        return currentTime >= openTime || currentTime <= closeTime;
      }
      
      return currentTime >= openTime && currentTime <= closeTime;
    } catch {
      return false;
    }
  };

  const currentlyOpen = isCurrentlyOpen();
  const todayHours = workingHours[currentDay];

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
            <View className="flex-row items-center gap-2 flex-1 justify-end">
              {isClosed ? (
                <>
                  <Icon name="close-circle" size={18} color="#ef4444" />
                  <Text className="text-red-600 font-semibold text-sm">Closed</Text>
                </>
              ) : hours?.open && hours?.close ? (
                <>
                  <Icon name="check-circle" size={18} color="#22c55e" />
                  <Text className="text-gray-900 font-semibold text-sm">
                    {formatTime(hours.open)} - {formatTime(hours.close)}
                  </Text>
                </>
              ) : (
                <>
                  <Icon name="help-circle" size={18} color="#9ca3af" />
                  <Text className="text-gray-500 font-medium text-sm">Not specified</Text>
                </>
              )}
            </View>
          </View>
        );
      })}

      {/* Current Status Card */}
      {todayHours && (
        <View className="bg-gray-50 px-5 py-4 border-t border-gray-200">
          <View className="flex-row items-center gap-2 flex-wrap">
            {currentlyOpen && !todayHours.isClosed ? (
              <>
                <View className="w-3 h-3 bg-green-500 rounded-full" />
                <Text className="text-base font-bold text-green-700">Open Now</Text>
                {todayHours.close && (
                  <Text className="text-sm text-gray-600 ml-1">
                    • Closes at {formatTime(todayHours.close)}
                  </Text>
                )}
              </>
            ) : todayHours.isClosed ? (
              <>
                <View className="w-3 h-3 bg-red-500 rounded-full" />
                <Text className="text-base font-bold text-red-700">Closed Today</Text>
              </>
            ) : todayHours.open && todayHours.close ? (
              <>
                <View className="w-3 h-3 bg-orange-500 rounded-full" />
                <Text className="text-base font-bold text-orange-700">Closed Now</Text>
                <Text className="text-sm text-gray-600 ml-1">
                  • Opens at {formatTime(todayHours.open)}
                </Text>
              </>
            ) : (
              <>
                <View className="w-3 h-3 bg-gray-400 rounded-full" />
                <Text className="text-base font-semibold text-gray-600">Hours not specified</Text>
              </>
            )}
          </View>
        </View>
      )}
    </View>
  );
};

export default WorkingHoursTab;


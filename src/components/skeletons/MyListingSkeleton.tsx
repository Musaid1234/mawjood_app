import React from 'react';
import { View } from 'react-native';

export const MyListingSkeleton = ({ count = 3 }: { count?: number }) => {
  return (
    <View className="mb-6">
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={index}
          className="bg-white rounded-2xl border border-gray-100 mb-4 mx-4 overflow-hidden"
        >
          {/* Image skeleton - Full width */}
          <View className="h-48 bg-gray-200" />
          
          {/* Content skeleton */}
          <View className="p-4">
            {/* Title */}
            <View className="h-5 bg-gray-200 rounded mb-2" style={{ width: '70%' }} />
            
            {/* Address */}
            <View className="h-4 bg-gray-200 rounded mb-3" style={{ width: '85%' }} />
            
            {/* Views and Category row */}
            <View className="flex-row items-center justify-between mb-3">
              <View className="h-3 bg-gray-200 rounded" style={{ width: '40%' }} />
              <View className="h-5 bg-gray-200 rounded-full" style={{ width: '30%' }} />
            </View>
            
            {/* Buttons */}
            <View className="flex-row gap-2">
              <View className="flex-1 h-10 bg-gray-200 rounded-lg" />
              <View className="flex-1 h-10 bg-gray-200 rounded-lg" />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};


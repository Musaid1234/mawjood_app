import React from 'react';
import { View } from 'react-native';

export const ReviewSkeleton = ({ count = 3 }: { count?: number }) => {
  return (
    <View className="mb-6">
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={index}
          className="bg-white rounded-2xl border border-gray-200 mb-4 mx-4 overflow-hidden"
        >
          {/* Image skeleton */}
          <View className="w-full h-32 bg-gray-200" />
          
          {/* Content skeleton */}
          <View className="p-4">
            {/* Business name */}
            <View className="h-4 bg-gray-200 rounded mb-2" style={{ width: '60%' }} />
            
            {/* Rating and date */}
            <View className="flex-row items-center gap-2 mb-2">
              <View className="h-3 bg-gray-200 rounded" style={{ width: '40%' }} />
              <View className="h-3 bg-gray-200 rounded" style={{ width: '30%' }} />
            </View>
            
            {/* Comment skeleton */}
            <View className="h-3 bg-gray-200 rounded mb-1" style={{ width: '100%' }} />
            <View className="h-3 bg-gray-200 rounded mb-3" style={{ width: '85%' }} />
            
            {/* Button skeleton */}
            <View className="pt-3 border-t border-gray-100">
              <View className="h-8 bg-gray-200 rounded-lg" style={{ width: '100%' }} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};


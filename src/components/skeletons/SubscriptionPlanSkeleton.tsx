import React from 'react';
import { View } from 'react-native';

export const SubscriptionPlanSkeleton = ({ count = 3 }: { count?: number }) => {
  return (
    <View className="mb-6">
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={index}
          className="bg-white rounded-2xl border-2 border-gray-200 mb-4 overflow-hidden"
        >
          <View className="p-5">
            {/* Popular badge skeleton */}
            <View className="absolute top-4 right-4 h-5 w-16 bg-gray-200 rounded" />
            
            {/* Plan name and price */}
            <View className="mb-4">
              <View className="h-6 bg-gray-200 rounded mb-2" style={{ width: '60%' }} />
              <View className="h-8 bg-gray-200 rounded mb-1" style={{ width: '50%' }} />
              <View className="h-3 bg-gray-200 rounded" style={{ width: '40%' }} />
            </View>
            
            {/* Description */}
            <View className="h-3 bg-gray-200 rounded mb-4" style={{ width: '80%' }} />
            
            {/* Features */}
            <View className="space-y-2 mb-6">
              <View className="h-4 bg-gray-200 rounded" style={{ width: '70%' }} />
              <View className="h-4 bg-gray-200 rounded" style={{ width: '80%' }} />
              <View className="h-4 bg-gray-200 rounded" style={{ width: '65%' }} />
            </View>
            
            {/* Button */}
            <View className="h-12 bg-gray-200 rounded-lg" />
          </View>
        </View>
      ))}
    </View>
  );
};


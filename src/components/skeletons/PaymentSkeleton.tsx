import React from 'react';
import { View } from 'react-native';

export const PaymentSkeleton = ({ count = 3 }: { count?: number }) => {
  return (
    <View className="mb-6">
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={index}
          className="bg-white rounded-2xl border border-gray-200 mb-4 mx-4 overflow-hidden"
        >
          <View className="p-4">
            {/* Header skeleton */}
            <View className="flex-row items-start justify-between mb-3">
              <View className="h-4 bg-gray-200 rounded flex-1" style={{ width: '60%' }} />
              <View className="h-6 bg-gray-200 rounded-full" style={{ width: '30%' }} />
            </View>
            
            {/* Details skeleton */}
            <View className="space-y-2 mb-3">
              <View className="h-3 bg-gray-200 rounded" style={{ width: '50%' }} />
              <View className="h-3 bg-gray-200 rounded" style={{ width: '45%' }} />
              <View className="h-3 bg-gray-200 rounded" style={{ width: '65%' }} />
            </View>
            
            {/* Amount skeleton */}
            <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
              <View className="h-3 bg-gray-200 rounded" style={{ width: '30%' }} />
              <View className="h-4 bg-gray-200 rounded" style={{ width: '40%' }} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};
import React from 'react';
import { View } from 'react-native';

export const EnquirySkeleton = ({ count = 3 }: { count?: number }) => {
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
              <View className="flex-row items-start flex-1">
                <View className="w-12 h-12 rounded-full bg-gray-200 mr-3" />
                <View className="flex-1">
                  <View className="h-4 bg-gray-200 rounded mb-2" style={{ width: '60%' }} />
                  <View className="h-3 bg-gray-200 rounded" style={{ width: '80%' }} />
                </View>
              </View>
              <View className="h-6 bg-gray-200 rounded-full" style={{ width: '30%' }} />
            </View>
            
            {/* Message skeleton */}
            <View className="mb-3">
              <View className="h-3 bg-gray-200 rounded mb-1" style={{ width: '100%' }} />
              <View className="h-3 bg-gray-200 rounded" style={{ width: '85%' }} />
            </View>
            
            {/* Contact skeleton */}
            <View className="flex-row gap-4 mb-3">
              <View className="h-3 bg-gray-200 rounded flex-1" />
              <View className="h-3 bg-gray-200 rounded flex-1" />
            </View>
            
            {/* Date skeleton */}
            <View className="h-3 bg-gray-200 rounded mb-3" style={{ width: '40%' }} />
            
            {/* Button skeleton */}
            <View className="h-10 bg-gray-200 rounded-lg" />
          </View>
        </View>
      ))}
    </View>
  );
};


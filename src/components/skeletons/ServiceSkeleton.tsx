import React from 'react';
import { View } from 'react-native';

export const ServiceSkeleton = ({ count = 3 }: { count?: number }) => {
  return (
    <View className="mb-6">
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={index}
          className="bg-white rounded-2xl border border-gray-200 mb-4 mx-4 overflow-hidden"
        >
          <View className="p-4">
            {/* Image skeleton */}
            <View className="w-full h-48 bg-gray-200 rounded-lg mb-4" />
            
            {/* Business info skeleton */}
            <View className="flex-row items-center justify-between border-b border-gray-200 pb-3 mb-4">
              <View className="flex-row items-center gap-3 flex-1">
                <View className="w-12 h-12 rounded-full bg-gray-200" />
                <View className="flex-1">
                  <View className="h-3 bg-gray-200 rounded mb-2" style={{ width: '40%' }} />
                  <View className="h-4 bg-gray-200 rounded" style={{ width: '60%' }} />
                </View>
              </View>
              <View className="flex-row gap-2">
                <View className="w-8 h-8 bg-gray-200 rounded-lg" />
                <View className="w-8 h-8 bg-gray-200 rounded-lg" />
              </View>
            </View>
            
            {/* Title skeleton */}
            <View className="h-5 bg-gray-200 rounded mb-2" style={{ width: '70%' }} />
            
            {/* Description skeleton */}
            <View className="h-3 bg-gray-200 rounded mb-1" style={{ width: '100%' }} />
            <View className="h-3 bg-gray-200 rounded mb-4" style={{ width: '85%' }} />
            
            {/* Price skeleton */}
            <View className="h-8 bg-gray-200 rounded-xl" style={{ width: '30%' }} />
          </View>
        </View>
      ))}
    </View>
  );
};


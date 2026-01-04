import React from 'react';
import { View } from 'react-native';

interface CategorySkeletonProps {
    variant?: 'horizontal' | 'grid' | 'small-icons' | 'compact-grid';
    count?: number;
  }
  
  export const CategorySkeleton = ({ 
    variant = 'horizontal', 
    count = 6 
  }: CategorySkeletonProps) => {
    if (variant === 'compact-grid') {
      return (
        <View className="mb-4 mt-2 px-3">
          <View className="flex-row flex-wrap justify-between">
            {Array.from({ length: count }).map((_, index) => (
              <View
                key={index}
                className="items-center"
                style={{ 
                  width: '23%',
                  marginBottom: 16
                }}
              >
                <View className="w-14 h-14 rounded-full bg-gray-200 mb-1.5 animate-pulse" />
                <View className="h-3 bg-gray-200 rounded animate-pulse" style={{ width: '90%', height: 14 }} />
              </View>
            ))}
          </View>
        </View>
      );
    }

    if (variant === 'small-icons') {
      return (
        <View className="mb-4 mt-2">
          <View className="flex-row" style={{ paddingHorizontal: 12, paddingVertical: 8 }}>
            {Array.from({ length: count }).map((_, index) => (
              <View key={index} className="items-center mx-2" style={{ width: 70 }}>
                <View className="w-14 h-14 rounded-full bg-gray-200 mb-1.5 border border-gray-200 animate-pulse" />
                <View className="h-3 bg-gray-200 rounded animate-pulse" style={{ width: '100%', height: 14 }} />
              </View>
            ))}
          </View>
        </View>
      );
    }

    if (variant === 'grid') {
      return (
        <View className="mb-2 mt-4">
          <View className="flex-row flex-wrap justify-start px-2">
            {Array.from({ length: count }).map((_, index) => (
              <View
                key={index}
                className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 animate-pulse"
                style={{ 
                  width: '31%',
                  marginBottom: 12,
                  marginHorizontal: '1%'
                }}
              >
                {/* Circular icon skeleton */}
                <View className="w-16 h-16 rounded-full bg-gray-200 mb-3 self-center" />
                {/* Category name skeleton */}
                <View className="h-4 bg-gray-200 rounded self-center" style={{ width: '80%' }} />
              </View>
            ))}
          </View>
        </View>
      );
    }
  
    // Horizontal variant - default
    return (
      <View className="mb-2 mt-4">
        <View className="flex-row" style={{ paddingHorizontal: 8 }}>
          {Array.from({ length: count }).map((_, index) => (
            <View key={index} className="items-center w-20 mx-2">
              <View className="w-16 h-16 rounded-xl bg-gray-200 mb-2 border border-gray-200 shadow-sm animate-pulse" />
              <View className="h-3 bg-gray-200 rounded w-full animate-pulse" />
            </View>
          ))}
        </View>
      </View>
    );
  };

export const BusinessCardSkeleton = ({ horizontal = true }: { horizontal?: boolean }) => {
  if (horizontal) {
    return (
      <View className="bg-white rounded-2xl mx-2 w-64 shadow-sm animate-pulse">
        <View className="h-40 bg-gray-200 rounded-t-2xl" />
        <View className="p-3">
          <View className="h-5 bg-gray-200 rounded mb-2" />
          <View className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
          <View className="h-3 bg-gray-200 rounded w-1/2 mb-1" />
          <View className="h-3 bg-gray-200 rounded w-1/3" />
          <View className="flex-row items-center mt-2 pt-2 border-t border-gray-100">
            <View className="w-12 h-6 bg-gray-200 rounded" />
            <View className="h-3 bg-gray-200 rounded w-20 ml-2" />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="bg-white rounded-2xl mx-4 mb-4 shadow-sm animate-pulse">
      <View className="h-48 bg-gray-200 rounded-t-2xl" />
      <View className="p-4">
        <View className="h-5 bg-gray-200 rounded mb-2" />
        <View className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
        <View className="h-3 bg-gray-200 rounded w-1/2 mb-1" />
        <View className="h-3 bg-gray-200 rounded w-1/3" />
      </View>
    </View>
  );
};

export const BlogCardSkeleton = () => {
  return (
    <View className="mx-4 mb-4 bg-white rounded-2xl shadow-sm animate-pulse">
      <View className="h-48 bg-gray-200 rounded-t-2xl" />
      <View className="p-4">
        <View className="h-5 bg-gray-200 rounded mb-2" />
        <View className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
        <View className="flex-row justify-between">
          <View className="h-3 bg-gray-200 rounded w-24" />
          <View className="h-3 bg-gray-200 rounded w-20" />
        </View>
      </View>
    </View>
  );
};

interface BusinessListSkeletonProps {
  horizontal?: boolean;
  count?: number;
}

export const BusinessListSkeleton = ({ 
  horizontal = true, 
  count = 3 
}: BusinessListSkeletonProps) => {
  if (horizontal) {
    return (
      <View className="flex-row px-4 mb-6">
        {Array.from({ length: count }).map((_, index) => (
          <BusinessCardSkeleton key={index} horizontal />
        ))}
      </View>
    );
  }

  return (
    <View className="mb-6">
      {Array.from({ length: count }).map((_, index) => (
        <BusinessCardSkeleton key={index} horizontal={false} />
      ))}
    </View>
  );
};

export const BlogListSkeleton = ({ count = 3 }: { count?: number }) => {
  return (
    <View className="mb-6">
      {Array.from({ length: count }).map((_, index) => (
        <BlogCardSkeleton key={index} />
      ))}
    </View>
  );
};
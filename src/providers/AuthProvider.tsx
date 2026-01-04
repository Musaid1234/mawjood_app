import React, { useEffect, ReactNode } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { useAuthStore } from '../store/authStore';

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const { isHydrated, checkAuth } = useAuthStore();

  useEffect(() => {
    // Check auth on mount after hydration
    if (isHydrated) {
      checkAuth();
    }
  }, [isHydrated, checkAuth]);

  // Only show loading if not hydrated yet
  // Once hydrated, show content even if auth check is in progress
  if (!isHydrated) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#1c4233" />
        <Text className="text-gray-600 mt-4">Loading...</Text>
      </View>
    );
  }

  return <>{children}</>;
}


import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

interface LoginPasswordFormProps {
  identifier: string;
  password: string;
  loading: boolean;
  showPassword: boolean;
  onIdentifierChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onTogglePassword: () => void;
  onSubmit: () => void;
}

export default function LoginPasswordForm({
  identifier,
  password,
  loading,
  showPassword,
  onIdentifierChange,
  onPasswordChange,
  onTogglePassword,
  onSubmit,
}: LoginPasswordFormProps) {
  return (
    <View className="space-y-4">
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">Email or Phone</Text>
        <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
          <Icon name="mail-outline" size={20} color="#9CA3AF" />
          <TextInput
            value={identifier}
            onChangeText={onIdentifierChange}
            placeholder="Enter email or phone"
            placeholderTextColor="#9CA3AF"
            className="flex-1 py-4 px-3 text-gray-900"
            autoCapitalize="none"
            keyboardType="email-address"
            editable={!loading}
          />
        </View>
      </View>

      <View className="mb-6">
        <Text className="text-gray-700 font-medium mb-2">Password</Text>
        <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
          <Icon name="lock-closed-outline" size={20} color="#9CA3AF" />
          <TextInput
            value={password}
            onChangeText={onPasswordChange}
            placeholder="Enter password"
            placeholderTextColor="#9CA3AF"
            secureTextEntry={!showPassword}
            className="flex-1 py-4 px-3 text-gray-900"
            editable={!loading}
          />
          <TouchableOpacity onPress={onTogglePassword}>
            <Icon name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        onPress={onSubmit}
        disabled={loading}
        className={`bg-primary py-4 rounded-xl ${loading ? 'opacity-50' : ''}`}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white text-center font-bold text-base">Login</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

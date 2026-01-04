import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

interface LoginOtpFormProps {
  identifier: string;
  otp: string;
  otpSent: boolean;
  loading: boolean;
  onIdentifierChange: (value: string) => void;
  onOtpChange: (value: string) => void;
  onSendOtp: () => void;
  onVerifyOtp: () => void;
  onResetOtp: () => void;
}

export default function LoginOtpForm({
  identifier,
  otp,
  otpSent,
  loading,
  onIdentifierChange,
  onOtpChange,
  onSendOtp,
  onVerifyOtp,
  onResetOtp,
}: LoginOtpFormProps) {
  return (
    <View className="space-y-4">
      {!otpSent ? (
        <>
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

          <TouchableOpacity
            onPress={onSendOtp}
            disabled={loading}
            className={`bg-primary py-4 rounded-xl ${loading ? 'opacity-50' : ''}`}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white text-center font-bold text-base">Send OTP</Text>
            )}
          </TouchableOpacity>
        </>
      ) : (
        <>
          <View className="mb-4">
            <Text className="text-gray-700 font-medium mb-2">Enter OTP</Text>
            <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
              <Icon name="key-outline" size={20} color="#9CA3AF" />
              <TextInput
                value={otp}
                onChangeText={onOtpChange}
                placeholder="Enter 4-digit OTP"
                placeholderTextColor="#9CA3AF"
                keyboardType="number-pad"
                maxLength={4}
                className="flex-1 py-4 px-3 text-gray-900 text-center text-2xl tracking-widest"
                editable={!loading}
              />
            </View>
          </View>

          <TouchableOpacity
            onPress={onVerifyOtp}
            disabled={loading}
            className={`bg-primary py-4 rounded-xl ${loading ? 'opacity-50' : ''}`}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white text-center font-bold text-base">Verify OTP</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={onResetOtp} className="py-2">
            <Text className="text-primary text-center font-medium">Resend OTP</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

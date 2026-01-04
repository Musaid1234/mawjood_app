import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';

interface OTPVerificationFormProps {
  otp: string;
  setOtp: (otp: string) => void;
  firstName: string;
  setFirstName: (name: string) => void;
  lastName: string;
  setLastName: (name: string) => void;
  isNewUser: boolean;
  showNameFields: boolean;
  authMethod: 'phone' | 'email';
  loading: boolean;
  onVerify: () => void;
  onBack: () => void;
}

export default function OTPVerificationForm({
  otp,
  setOtp,
  firstName,
  setFirstName,
  lastName,
  setLastName,
  isNewUser,
  showNameFields,
  authMethod,
  loading,
  onVerify,
  onBack,
}: OTPVerificationFormProps) {
  return (
    <View className="space-y-4">
      <View>
        <Text className="text-sm font-medium text-gray-700 mb-2">
          Enter OTP {authMethod === 'phone' && '(Static: 12345)'}
        </Text>
        <TextInput
          value={otp}
          onChangeText={(text) => setOtp(text.replace(/\D/g, '').slice(0, 6))}
          placeholder="Enter OTP"
          className="border border-gray-300 rounded-lg px-4 py-3 bg-white text-center text-xl tracking-widest"
          keyboardType="number-pad"
          maxLength={6}
          editable={!loading}
        />
      </View>

      {isNewUser && showNameFields && (
        <>
          <View>
            <Text className="text-sm font-medium text-gray-700 mb-2">First Name</Text>
            <TextInput
              value={firstName}
              onChangeText={setFirstName}
              placeholder="Enter first name"
              className="border border-gray-300 rounded-lg px-4 py-3 bg-white"
              editable={!loading}
            />
          </View>
          <View>
            <Text className="text-sm font-medium text-gray-700 mb-2">Last Name</Text>
            <TextInput
              value={lastName}
              onChangeText={setLastName}
              placeholder="Enter last name"
              className="border border-gray-300 rounded-lg px-4 py-3 bg-white"
              editable={!loading}
            />
          </View>
        </>
      )}

      <View className="flex-row gap-2">
        <TouchableOpacity
          onPress={onBack}
          disabled={loading}
          className="flex-1 border-2 border-gray-300 py-3 rounded-lg"
        >
          <Text className="text-gray-700 text-center font-semibold">Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onVerify}
          disabled={loading || !otp.trim()}
          className={`flex-1 bg-primary py-3 rounded-lg ${loading || !otp.trim() ? 'opacity-50' : ''}`}
        >
          <Text className="text-white text-center font-semibold">
            {loading ? 'Verifying...' : 'Verify OTP'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}


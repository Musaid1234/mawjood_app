import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';

interface EmailAuthFormProps {
  email: string;
  setEmail: (email: string) => void;
  firstName: string;
  setFirstName: (name: string) => void;
  lastName: string;
  setLastName: (name: string) => void;
  showNameFields: boolean;
  loading: boolean;
  onSendOTP: () => void;
}

export default function EmailAuthForm({
  email,
  setEmail,
  firstName,
  setFirstName,
  lastName,
  setLastName,
  showNameFields,
  loading,
  onSendOTP,
}: EmailAuthFormProps) {
  return (
    <View className="space-y-4">
      <View>
        <Text className="text-sm font-medium text-gray-700 mb-2">Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email"
          className="border border-gray-300 rounded-lg px-4 py-3 bg-white"
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!loading}
        />
      </View>

      {showNameFields && (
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

      <TouchableOpacity
        onPress={onSendOTP}
        disabled={loading || !email.trim()}
        className={`bg-primary py-3 rounded-lg ${loading || !email.trim() ? 'opacity-50' : ''}`}
      >
        <Text className="text-white text-center font-semibold">
          {loading ? 'Sending...' : 'Send OTP'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}


import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface PhoneAuthFormProps {
  phone: string;
  setPhone: (phone: string) => void;
  firstName: string;
  setFirstName: (name: string) => void;
  lastName: string;
  setLastName: (name: string) => void;
  showNameFields: boolean;
  loading: boolean;
  onSendOTP: () => void;
}

export default function PhoneAuthForm({
  phone,
  setPhone,
  firstName,
  setFirstName,
  lastName,
  setLastName,
  showNameFields,
  loading,
  onSendOTP,
}: PhoneAuthFormProps) {
  return (
    <View className="space-y-4">
      <View>
        <Text className="text-sm font-medium text-gray-700 mb-2">Phone Number</Text>
        <View className="flex-row gap-2">
          <View className="flex-row items-center justify-center gap-1.5 px-3 py-3 border border-gray-300 rounded-lg bg-gray-50 min-w-[85px]">
            <Text className="text-lg">🇸🇦</Text>
            <Text className="text-sm font-medium">+966</Text>
          </View>
          <TextInput
            value={phone}
            onChangeText={(text) => setPhone(text.replace(/\D/g, ''))}
            placeholder="Enter phone number"
            className="flex-1 border border-gray-300 rounded-lg px-4 py-3 bg-white"
            keyboardType="phone-pad"
            editable={!loading}
          />
        </View>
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
        disabled={loading || !phone.trim()}
        className={`bg-primary py-3 rounded-lg ${loading || !phone.trim() ? 'opacity-50' : ''}`}
      >
        <Text className="text-white text-center font-semibold">
          {loading ? 'Sending...' : 'Send OTP'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}


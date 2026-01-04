import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { RegisterData } from '../../services/auth.service';

interface SignupFormProps {
  formData: RegisterData;
  loading: boolean;
  agreeToTerms: boolean;
  registerAsBusiness: boolean;
  showPassword: boolean;
  onChange: (field: keyof RegisterData, value: string) => void;
  onToggleBusiness: () => void;
  onTogglePassword: () => void;
  onToggleTerms: () => void;
  onSubmit: () => void;
}

export default function SignupForm({
  formData,
  loading,
  agreeToTerms,
  registerAsBusiness,
  showPassword,
  onChange,
  onToggleBusiness,
  onTogglePassword,
  onToggleTerms,
  onSubmit,
}: SignupFormProps) {
  return (
    <View className="flex-1 px-6 py-8">
      <View className="mb-6">
        <Text className="text-3xl font-bold text-gray-900 mb-2">Create Account</Text>
        <Text className="text-gray-600 text-base">Sign up for a seamless experience</Text>
      </View>

      <View className="flex-row gap-3 mb-4">
        <View className="flex-1">
          <Text className="text-gray-700 font-medium mb-2">First Name *</Text>
          <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
            <Icon name="person-outline" size={20} color="#9CA3AF" />
            <TextInput
              value={formData.firstName}
              onChangeText={(value) => onChange('firstName', value)}
              placeholder="John"
              placeholderTextColor="#9CA3AF"
              className="flex-1 py-4 px-3 text-gray-900"
              editable={!loading}
            />
          </View>
        </View>

        <View className="flex-1">
          <Text className="text-gray-700 font-medium mb-2">Last Name *</Text>
          <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
            <Icon name="person-outline" size={20} color="#9CA3AF" />
            <TextInput
              value={formData.lastName}
              onChangeText={(value) => onChange('lastName', value)}
              placeholder="Doe"
              placeholderTextColor="#9CA3AF"
              className="flex-1 py-4 px-3 text-gray-900"
              editable={!loading}
            />
          </View>
        </View>
      </View>

      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">Email Address *</Text>
        <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
          <Icon name="mail-outline" size={20} color="#9CA3AF" />
          <TextInput
            value={formData.email}
            onChangeText={(value) => onChange('email', value)}
            placeholder="john@example.com"
            placeholderTextColor="#9CA3AF"
            className="flex-1 py-4 px-3 text-gray-900"
            autoCapitalize="none"
            keyboardType="email-address"
            editable={!loading}
          />
        </View>
      </View>

      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">Phone Number *</Text>
        <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
          <Icon name="call-outline" size={20} color="#9CA3AF" />
          <Text className="text-gray-600 mr-2">+966</Text>
          <TextInput
            value={formData.phone}
            onChangeText={(value) => onChange('phone', value)}
            placeholder="5XXXXXXXX"
            placeholderTextColor="#9CA3AF"
            className="flex-1 py-4 px-3 text-gray-900"
            keyboardType="phone-pad"
            editable={!loading}
          />
        </View>
      </View>

      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">Password *</Text>
        <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
          <Icon name="lock-closed-outline" size={20} color="#9CA3AF" />
          <TextInput
            value={formData.password}
            onChangeText={(value) => onChange('password', value)}
            placeholder="Min. 6 characters"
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

      <View className="flex-row items-center justify-between bg-gray-50 rounded-xl px-4 py-4 mb-4">
        <Text className="text-gray-700 font-medium">Register as a Business?</Text>
        <TouchableOpacity
          onPress={onToggleBusiness}
          className={`w-14 h-7 rounded-full justify-center ${registerAsBusiness ? 'bg-primary' : 'bg-gray-300'}`}
        >
          <View className={`w-5 h-5 rounded-full bg-white ${registerAsBusiness ? 'self-end mr-1' : 'self-start ml-1'}`} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={onToggleTerms} className="flex-row items-start mb-6">
        <View
          className={`w-5 h-5 rounded border-2 ${agreeToTerms ? 'bg-primary border-primary' : 'border-gray-300'} items-center justify-center mr-3 mt-0.5`}
        >
          {agreeToTerms && <Icon name="checkmark" size={16} color="#fff" />}
        </View>
        <Text className="flex-1 text-gray-600 text-sm">
          I agree to <Text className="text-primary font-medium">Terms and Conditions</Text> and{' '}
          <Text className="text-primary font-medium">Privacy Policy</Text>
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onSubmit}
        disabled={loading}
        className={`bg-primary py-4 rounded-xl mb-4 ${loading ? 'opacity-50' : ''}`}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white text-center font-bold text-base">Create Account</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

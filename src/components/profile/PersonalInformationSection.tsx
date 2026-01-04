import React from 'react';
import { View, TextInput } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { VerificationBadge } from './VerificationBadge';

interface PersonalInformationSectionProps {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  hasEmail: boolean;
  hasPhone: boolean;
  onFirstNameChange: (text: string) => void;
  onLastNameChange: (text: string) => void;
  onEmailChange: (text: string) => void;
  onPhoneChange: (text: string) => void;
}

export const PersonalInformationSection: React.FC<PersonalInformationSectionProps> = ({
  firstName,
  lastName,
  email,
  phone,
  emailVerified,
  phoneVerified,
  hasEmail,
  hasPhone,
  onFirstNameChange,
  onLastNameChange,
  onEmailChange,
  onPhoneChange,
}) => {
  return (
    <View className="bg-white mx-4 mt-4 rounded-lg border border-gray-200 p-4">
      <Text className="text-base font-semibold text-gray-900 mb-4">
        Personal Information
      </Text>

      <View className="space-y-4">
        {/* First Name and Last Name */}
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              First Name
            </Text>
            <TextInput
              value={firstName}
              onChangeText={onFirstNameChange}
              placeholder="Enter first name"
              className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
              placeholderTextColor="#9ca3af"
            />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Last Name
            </Text>
            <TextInput
              value={lastName}
              onChangeText={onLastNameChange}
              placeholder="Enter last name"
              className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
              placeholderTextColor="#9ca3af"
            />
          </View>
        </View>

        {/* Email Address */}
        <View>
          <View className="flex-row items-center mb-2">
            <Icon name="email" size={16} color="#6b7280" style={{ marginRight: 6 }} />
            <Text className="text-sm font-medium text-gray-700">
              Email Address
            </Text>
          </View>
          <View className="relative">
            <TextInput
              value={email}
              onChangeText={onEmailChange}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!emailVerified || !hasEmail}
              placeholder={
                hasEmail
                  ? 'Enter email address'
                  : 'Add email address (optional)'
              }
              className={`bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 pr-24 text-gray-900 ${
                emailVerified && hasEmail ? 'opacity-60' : ''
              }`}
              placeholderTextColor="#9ca3af"
            />
            {hasEmail && (
              <View className="absolute right-3" style={{ top: 12 }}>
                <VerificationBadge verified={emailVerified} />
              </View>
            )}
          </View>
          {!emailVerified && (
            <Text className="text-xs text-gray-500 mt-1">
              {hasEmail
                ? 'You can update your email address. Verification will be reset after update.'
                : 'Add an email address to receive notifications and updates.'}
            </Text>
          )}
        </View>

        {/* Phone Number */}
        <View>
          <View className="flex-row items-center mb-2">
            <Icon name="phone" size={16} color="#6b7280" style={{ marginRight: 6 }} />
            <Text className="text-sm font-medium text-gray-700">
              Phone Number
            </Text>
          </View>
          <View className="relative">
            <TextInput
              value={phone}
              onChangeText={onPhoneChange}
              keyboardType="phone-pad"
              editable={!phoneVerified || !hasPhone}
              placeholder={
                hasPhone
                  ? 'Enter phone number'
                  : 'Add phone number (optional)'
              }
              className={`bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 pr-24 text-gray-900 ${
                phoneVerified && hasPhone ? 'opacity-60' : ''
              }`}
              placeholderTextColor="#9ca3af"
            />
            {hasPhone && (
              <View className="absolute right-3" style={{ top: 12 }}>
                <VerificationBadge verified={phoneVerified} />
              </View>
            )}
          </View>
          {!phoneVerified && (
            <Text className="text-xs text-gray-500 mt-1">
              {hasPhone
                ? 'You can update your phone number. Verification will be reset after update.'
                : 'Add a phone number to receive SMS notifications and updates.'}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};


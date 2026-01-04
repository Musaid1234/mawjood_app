import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

interface AuthPromptProps {
  title?: string;
  description?: string;
  loginLabel?: string;
  signupLabel?: string;
  onLogin: () => void;
  onSignup?: () => void;
}

export default function AuthPrompt({
  title = 'Account Required',
  description = 'Login or create an account to access this feature.',
  loginLabel = 'Login',
  signupLabel = 'Create Account',
  onLogin,
  onSignup,
}: AuthPromptProps) {
  return (
    <View className="flex-1 justify-center items-center px-8">
      <View className="w-32 h-32 bg-primary/10 rounded-full items-center justify-center mb-6">
        <Icon name="lock-closed-outline" size={52} color="#1c4233" />
      </View>
      <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">{title}</Text>
      <Text className="text-gray-600 text-center mb-8 text-base">{description}</Text>

      <TouchableOpacity
        onPress={onLogin}
        className="bg-primary py-4 px-12 rounded-xl mb-4 w-full"
      >
        <Text className="text-white text-center font-bold text-base">{loginLabel}</Text>
      </TouchableOpacity>

      {onSignup ? (
        <TouchableOpacity
          onPress={onSignup}
          className="border-2 border-primary py-4 px-12 rounded-xl w-full"
        >
          <Text className="text-primary text-center font-bold text-base">{signupLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

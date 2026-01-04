import React from 'react';
import { View, Image, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { Text } from '../common/Text';
import { User } from '../../store/authStore';

interface AccountHeaderProps {
  user: User;
}

export const AccountHeader: React.FC<AccountHeaderProps> = ({ user }) => {
  return (
    <View className="bg-primary-500 border-b-2 border-white rounded-b-3xl py-3 shadow-lg">
      <StatusBar barStyle="light-content" backgroundColor="#1c4233" />
      <SafeAreaView edges={['top']}>
        <View className="px-4 pb-6">
          <View className="flex-row items-center">
            <View className="w-20 h-20 rounded-full bg-white/20 border-4 border-white shadow-md items-center justify-center overflow-hidden">
              {user.avatar ? (
                <Image
                  source={{ uri: user.avatar }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <Text className="text-white text-2xl font-bold">
                  {user.firstName[0]}
                  {user.lastName[0]}
                </Text>
              )}
            </View>

            <View className="flex-1 ml-4">
              <Text className="text-white text-2xl font-bold">
                {user.firstName} {user.lastName}
              </Text>
              <Text className="text-white/90 text-sm mt-1">{user.email}</Text>

              <View className="flex-row flex-wrap gap-2 mt-3">
                <View className="bg-white/20 px-3 py-1 rounded-full">
                  <Text className="text-white text-xs font-semibold capitalize">{user.role}</Text>
                </View>

                {user.status && (
                  <View className="bg-white/15 px-3 py-1 rounded-full">
                    <Text className="text-white text-xs font-semibold capitalize">
                      {user.status.toLowerCase()}
                    </Text>
                  </View>
                )}

                {/* {user.emailVerified && (
                  <View className="bg-white/20 px-3 py-1 rounded-full flex-row items-center gap-1">
                    <Icon name="checkmark-circle" size={14} color="#ffffff" />
                    <Text className="text-white text-xs font-semibold">Email Verified</Text>
                  </View>
                )}

                {user.phoneVerified && (
                  <View className="bg-white/20 px-3 py-1 rounded-full flex-row items-center gap-1">
                    <Icon name="call" size={14} color="#ffffff" />
                    <Text className="text-white text-xs font-semibold">Phone Verified</Text>
                  </View>
                )} */}
              </View>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
};

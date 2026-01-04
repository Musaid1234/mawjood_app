import React, { useState, useEffect } from 'react';
import { View, Modal, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { Text } from '../../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { ActivityIndicator } from 'react-native-paper';
import { adminService, User } from '../../../services/admin.service';

interface EditUserModalProps {
  visible: boolean;
  userId: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function EditUserModal({
  visible,
  userId,
  onClose,
  onSuccess,
}: EditUserModalProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (visible && userId) {
      fetchUser();
    } else {
      // Reset form when modal closes
      setFirstName('');
      setLastName('');
      setEmail('');
      setPhone('');
    }
  }, [visible, userId]);

  const fetchUser = async () => {
    if (!userId) return;
    try {
      setFetching(true);
      const response = await adminService.getUserById(userId);
      const user = response.data;
      setFirstName(user.firstName || '');
      setLastName(user.lastName || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
    } catch (error: any) {
      console.error('Error fetching user:', error);
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async () => {
    if (!userId) return;

    if (!firstName || !lastName || !email || !phone) {
      return;
    }

    try {
      setLoading(true);
      await adminService.updateUser(userId, {
        firstName,
        lastName,
        email,
        phone,
      });
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error updating user:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 justify-end"
        >
          <View className="bg-white rounded-t-3xl max-h-[90%]">
            {/* Header */}
            <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
              <Text className="text-lg font-bold text-gray-900">Edit User</Text>
              <TouchableOpacity onPress={onClose}>
                <Icon name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
              {fetching ? (
                <View className="py-8 items-center justify-center">
                  <ActivityIndicator size="large" color="#1c4233" />
                </View>
              ) : (
                <View className="gap-4">
                  <View className="flex-row gap-3">
                    <View className="flex-1">
                      <Text className="text-sm font-medium text-gray-700 mb-2">First Name</Text>
                      <TextInput
                        className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
                        placeholder="Enter first name"
                        value={firstName}
                        onChangeText={setFirstName}
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-medium text-gray-700 mb-2">Last Name</Text>
                      <TextInput
                        className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
                        placeholder="Enter last name"
                        value={lastName}
                        onChangeText={setLastName}
                      />
                    </View>
                  </View>

                  <View>
                    <Text className="text-sm font-medium text-gray-700 mb-2">Email</Text>
                    <TextInput
                      className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
                      placeholder="Enter email address"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>

                  <View>
                    <Text className="text-sm font-medium text-gray-700 mb-2">Phone</Text>
                    <TextInput
                      className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
                      placeholder="Enter phone number"
                      value={phone}
                      onChangeText={(value) => {
                        // Only allow numeric characters and + at the start
                        let cleaned = value;
                        if (cleaned.startsWith('+')) {
                          const afterPlus = cleaned.slice(1).replace(/\D/g, '');
                          cleaned = '+' + afterPlus;
                        } else {
                          cleaned = cleaned.replace(/\D/g, '');
                        }
                        const maxLength = cleaned.startsWith('+') ? 16 : 15;
                        setPhone(cleaned.slice(0, maxLength));
                      }}
                      keyboardType="phone-pad"
                      maxLength={16}
                    />
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Footer */}
            <View className="flex-row gap-3 p-4 border-t border-gray-200">
              <TouchableOpacity
                onPress={onClose}
                className="flex-1 bg-gray-100 rounded-lg py-3 items-center"
                disabled={loading}
              >
                <Text className="text-gray-700 font-semibold">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSubmit}
                className="flex-1 bg-[#1c4233] rounded-lg py-3 items-center"
                disabled={loading || fetching}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text className="text-white font-semibold">Save Changes</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}


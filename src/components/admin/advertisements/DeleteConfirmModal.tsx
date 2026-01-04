import React from 'react';
import { View, Modal, TouchableOpacity, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';

interface DeleteConfirmModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
}

export default function DeleteConfirmModal({
  visible,
  onClose,
  onConfirm,
  isDeleting,
}: DeleteConfirmModalProps) {
  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View className="flex-1 bg-black/50 items-center justify-center px-4">
        <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
          <View className="items-center mb-4">
            <View className="bg-red-100 rounded-full p-3 mb-3">
              <Icon name="alert-circle" size={32} color="#ef4444" />
            </View>
            <Text className="text-xl font-bold text-gray-900 text-center">
              Are you absolutely sure?
            </Text>
          </View>

          <Text className="text-sm text-gray-600 text-center mb-6">
            This action cannot be undone. This will permanently delete the advertisement
            and remove it from all pages where it's displayed.
          </Text>

          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={onClose}
              disabled={isDeleting}
              className="flex-1 border border-gray-200 rounded-lg py-3 items-center"
            >
              <Text className="text-gray-700 font-medium">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              disabled={isDeleting}
              className="flex-1 bg-red-600 rounded-lg py-3 items-center"
              style={{ opacity: isDeleting ? 0.5 : 1 }}
            >
              {isDeleting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-medium">Delete</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}


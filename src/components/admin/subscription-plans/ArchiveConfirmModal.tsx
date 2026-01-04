import React from 'react';
import { View, Modal, TouchableOpacity, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { SubscriptionPlan } from '../../../services/subscription.service';

interface ArchiveConfirmModalProps {
  visible: boolean;
  plan: SubscriptionPlan | null;
  onClose: () => void;
  onConfirm: () => void;
  isArchiving: boolean;
}

export default function ArchiveConfirmModal({
  visible,
  plan,
  onClose,
  onConfirm,
  isArchiving,
}: ArchiveConfirmModalProps) {
  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View className="flex-1 bg-black/50 items-center justify-center px-4">
        <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
          <View className="items-center mb-4">
            <View className="bg-amber-100 rounded-full p-3 mb-3">
              <Icon name="archive-alert" size={32} color="#f59e0b" />
            </View>
            <Text className="text-xl font-bold text-gray-900 text-center">
              Archive subscription plan?
            </Text>
          </View>

          <Text className="text-sm text-gray-600 text-center mb-6">
            This will hide{' '}
            <Text className="font-semibold">{plan?.name ?? 'this plan'}</Text> from businesses until you
            reactivate it.
          </Text>

          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={onClose}
              disabled={isArchiving}
              className="flex-1 border border-gray-200 rounded-lg py-3 items-center"
            >
              <Text className="text-gray-700 font-medium">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              disabled={isArchiving}
              className="flex-1 bg-[#1c4233] rounded-lg py-3 items-center"
              style={{ opacity: isArchiving ? 0.5 : 1 }}
            >
              {isArchiving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-medium">Archive</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}


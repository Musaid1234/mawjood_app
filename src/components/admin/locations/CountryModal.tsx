import React, { useState, useEffect } from 'react';
import { Modal, View, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Country } from '../../../services/city.service';

interface CountryModalProps {
  visible: boolean;
  onClose: () => void;
  country?: Country | null;
  onSave: (countryData: { name: string; slug: string; code?: string }) => Promise<void>;
}

export default function CountryModal({ visible, onClose, country, onSave }: CountryModalProps) {
  const isEditMode = !!country;
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if (isEditMode && country) {
        setName(country.name);
        setSlug(country.slug);
        setCode(country.code || '');
      } else {
        setName('');
        setSlug('');
        setCode('');
      }
    }
  }, [visible, country, isEditMode]);

  useEffect(() => {
    if (!isEditMode && name) {
      const generatedSlug = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setSlug(generatedSlug);
    }
  }, [name, isEditMode]);

  const handleSubmit = async () => {
    if (!name.trim() || !slug.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      await onSave({
        name: name.trim(),
        slug: slug.trim(),
        code: code.trim() || undefined,
      });
      onClose();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save country');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[90%]">
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <Text className="text-xl font-bold text-gray-900">
              {isEditMode ? 'Edit Country' : 'Add New Country'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
            <View className="gap-4">
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">
                  Country Name <Text className="text-red-500">*</Text>
                </Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                  placeholder="e.g., Saudi Arabia"
                  value={name}
                  onChangeText={setName}
                />
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">
                  Slug <Text className="text-red-500">*</Text>
                </Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                  placeholder="e.g., saudi-arabia"
                  value={slug}
                  onChangeText={setSlug}
                />
                <Text className="text-xs text-gray-500 mt-1">
                  URL-friendly version (lowercase, hyphens only)
                </Text>
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">Country Code (Optional)</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                  placeholder="e.g., SA"
                  value={code}
                  onChangeText={setCode}
                  maxLength={3}
                />
              </View>
            </View>
          </ScrollView>

          <View className="flex-row gap-3 p-4 border-t border-gray-200">
            <TouchableOpacity
              onPress={onClose}
              className="flex-1 border border-gray-200 rounded-lg py-3 items-center"
            >
              <Text className="text-gray-700 font-medium">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={loading}
              className="flex-1 bg-[#1c4233] rounded-lg py-3 items-center"
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-medium">
                  {isEditMode ? 'Update Country' : 'Create Country'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}


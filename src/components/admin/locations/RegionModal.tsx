import React, { useState, useEffect } from 'react';
import { Modal, View, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Region, Country } from '../../../services/city.service';
import CustomPicker from '../users/CustomPicker';

interface RegionModalProps {
  visible: boolean;
  onClose: () => void;
  region?: Region | null;
  countries: Country[];
  defaultCountryId?: string;
  onSave: (regionData: { name: string; slug: string; countryId: string }) => Promise<void>;
}

export default function RegionModal({ visible, onClose, region, countries, defaultCountryId, onSave }: RegionModalProps) {
  const isEditMode = !!region;
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [countryId, setCountryId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if (isEditMode && region) {
        setName(region.name);
        setSlug(region.slug);
        setCountryId(region.countryId);
      } else {
        setName('');
        setSlug('');
        setCountryId(defaultCountryId || countries[0]?.id || '');
      }
    }
  }, [visible, region, isEditMode, countries, defaultCountryId]);

  useEffect(() => {
    if (!isEditMode && name) {
      const generatedSlug = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setSlug(generatedSlug);
    }
  }, [name, isEditMode]);

  const handleSubmit = async () => {
    if (!name.trim() || !slug.trim() || !countryId) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      await onSave({ name: name.trim(), slug: slug.trim(), countryId });
      onClose();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save state');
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
              {isEditMode ? 'Edit State' : 'Add New State'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
            <View className="gap-4">
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">
                  State Name <Text className="text-red-500">*</Text>
                </Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                  placeholder="e.g., Central Region"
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
                  placeholder="e.g., central-region"
                  value={slug}
                  onChangeText={setSlug}
                />
                <Text className="text-xs text-gray-500 mt-1">
                  URL-friendly version (lowercase, hyphens only)
                </Text>
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">
                  Country <Text className="text-red-500">*</Text>
                </Text>
                <CustomPicker
                  value={countryId || 'none'}
                  onValueChange={(value: string) => setCountryId(value === 'none' ? '' : value)}
                  placeholder="Select a country"
                  items={countries.map((c) => ({ label: c.name, value: c.id }))}
                />
                {countries.length === 0 && (
                  <Text className="text-xs text-red-500 mt-1">
                    Add a country before creating states.
                  </Text>
                )}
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
              disabled={loading || countries.length === 0}
              className="flex-1 bg-[#1c4233] rounded-lg py-3 items-center"
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-medium">
                  {isEditMode ? 'Update State' : 'Create State'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}


import React, { useState, useEffect } from 'react';
import { Modal, View, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { City, Region } from '../../../services/city.service';
import CustomPicker from '../users/CustomPicker';

interface CityModalProps {
  visible: boolean;
  onClose: () => void;
  city?: City | null;
  regions: Region[];
  onSave: (cityData: { name: string; slug: string; regionId: string }) => Promise<void>;
}

export default function CityModal({ visible, onClose, city, regions, onSave }: CityModalProps) {
  const isEditMode = !!city;
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [regionId, setRegionId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if (isEditMode && city) {
        setName(city.name);
        setSlug(city.slug);
        setRegionId(city.regionId);
      } else {
        setName('');
        setSlug('');
        setRegionId(regions[0]?.id || '');
      }
    }
  }, [visible, city, isEditMode, regions]);

  useEffect(() => {
    if (!isEditMode && name) {
      const generatedSlug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setSlug(generatedSlug);
    }
  }, [name, isEditMode]);

  const handleSubmit = async () => {
    if (!name.trim() || !slug.trim() || !regionId) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      await onSave({ name: name.trim(), slug: slug.trim(), regionId });
      onClose();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save city');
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
              {isEditMode ? 'Edit City' : 'Add New City'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
            <View className="gap-4">
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">
                  City Name <Text className="text-red-500">*</Text>
                </Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                  placeholder="e.g., Riyadh"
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
                  placeholder="e.g., riyadh"
                  value={slug}
                  onChangeText={setSlug}
                  editable={!isEditMode}
                />
                {!isEditMode && (
                  <Text className="text-xs text-gray-500 mt-1">
                    Slug will be auto-generated from name
                  </Text>
                )}
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">
                  State <Text className="text-red-500">*</Text>
                </Text>
                <CustomPicker
                  value={regionId || 'none'}
                  onValueChange={(value: string) => setRegionId(value === 'none' ? '' : value)}
                  placeholder="Select a State"
                  items={regions.map((r) => ({ label: r.name, value: r.id }))}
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
                  {isEditMode ? 'Update City' : 'Create City'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}


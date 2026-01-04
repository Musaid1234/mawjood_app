import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import DatePicker from 'react-native-date-picker';

interface BasicFieldsSectionProps {
  title: string;
  onTitleChange: (value: string) => void;
  targetUrl: string;
  onTargetUrlChange: (value: string) => void;
  openInNewTab: boolean;
  onOpenInNewTabChange: (value: boolean) => void;
  isActive: boolean;
  onIsActiveChange: (value: boolean) => void;
  startsAt: Date | null;
  onStartsAtChange: (date: Date | null) => void;
  endsAt: Date | null;
  onEndsAtChange: (date: Date | null) => void;
  notes: string;
  onNotesChange: (value: string) => void;
  submitting: boolean;
  errors: Record<string, string>;
}

export default function BasicFieldsSection({
  title,
  onTitleChange,
  targetUrl,
  onTargetUrlChange,
  openInNewTab,
  onOpenInNewTabChange,
  isActive,
  onIsActiveChange,
  startsAt,
  onStartsAtChange,
  endsAt,
  onEndsAtChange,
  notes,
  onNotesChange,
  submitting,
  errors,
}: BasicFieldsSectionProps) {
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  return (
    <View className="space-y-6">
      {/* Title */}
      <View>
        <Text className="text-sm font-medium text-gray-700 mb-2">
          Title <Text className="text-red-500">*</Text>
        </Text>
        <TextInput
          className={`bg-gray-50 border rounded-lg px-3 py-3 text-gray-900 ${
            errors.title ? 'border-red-500' : 'border-gray-200'
          }`}
          placeholder="e.g., Special Offer"
          value={title}
          onChangeText={onTitleChange}
          editable={!submitting}
        />
        {errors.title && <Text className="mt-1 text-sm text-red-600">{errors.title}</Text>}
      </View>

      {/* Target URL */}
      <View>
        <Text className="text-sm font-medium text-gray-700 mb-2">
          Redirect URL <Text className="text-red-500">*</Text>
        </Text>
        <TextInput
          className={`bg-gray-50 border rounded-lg px-3 py-3 text-gray-900 ${
            errors.targetUrl ? 'border-red-500' : 'border-gray-200'
          }`}
          placeholder="https://example.com or /businesses/slug"
          value={targetUrl}
          onChangeText={onTargetUrlChange}
          editable={!submitting}
          autoCapitalize="none"
        />
        {errors.targetUrl && <Text className="mt-1 text-sm text-red-600">{errors.targetUrl}</Text>}
        <Text className="mt-1 text-xs text-gray-500">
          Where users will be redirected when they click the ad
        </Text>
      </View>

      {/* Open in new tab checkbox */}
      <View>
        <Text className="text-sm font-medium text-gray-700 mb-2">Link Behavior</Text>
        <TouchableOpacity
          onPress={() => onOpenInNewTabChange(!openInNewTab)}
          disabled={submitting}
          className="flex-row items-center"
          style={{ opacity: submitting ? 0.5 : 1 }}
        >
          <View
            className={`w-5 h-5 border-2 rounded ${
              openInNewTab
                ? 'bg-[#1c4233] border-[#1c4233]'
                : 'border-gray-300 bg-white'
            } items-center justify-center`}
          >
            {openInNewTab && <Icon name="check" size={14} color="white" />}
          </View>
          <Text className="ml-2 text-sm text-gray-900">Open link in new tab</Text>
        </TouchableOpacity>
        <Text className="mt-1 text-xs text-gray-500">
          If checked, clicking the ad will open the link in a new browser tab
        </Text>
      </View>

      {/* Active checkbox */}
      <View>
        <Text className="text-sm font-medium text-gray-700 mb-2">Active</Text>
        <TouchableOpacity
          onPress={() => onIsActiveChange(!isActive)}
          disabled={submitting}
          className="flex-row items-center"
          style={{ opacity: submitting ? 0.5 : 1 }}
        >
          <View
            className={`w-5 h-5 border-2 rounded ${
              isActive
                ? 'bg-[#1c4233] border-[#1c4233]'
                : 'border-gray-300 bg-white'
            } items-center justify-center`}
          >
            {isActive && <Icon name="check" size={14} color="white" />}
          </View>
          <Text className="ml-2 text-sm text-gray-900">Show this banner on the site</Text>
        </TouchableOpacity>
      </View>

      {/* Start and End dates */}
      <View className="space-y-4">
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">Start at (optional)</Text>
          <TouchableOpacity
            onPress={() => setShowStartDatePicker(true)}
            disabled={submitting}
            className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-3 flex-row items-center justify-between"
            style={{ opacity: submitting ? 0.5 : 1 }}
          >
            <Text className="text-sm text-gray-700">
              {startsAt ? new Date(startsAt).toLocaleString() : 'Pick a date'}
            </Text>
            <Icon name="calendar" size={16} color="#6b7280" />
          </TouchableOpacity>
          {startsAt && (
            <TouchableOpacity
              onPress={() => onStartsAtChange(null)}
              className="mt-2 flex-row items-center gap-1"
            >
              <Icon name="close" size={14} color="#6b7280" />
              <Text className="text-xs text-gray-600">Clear</Text>
            </TouchableOpacity>
          )}
          <Text className="mt-1 text-xs text-gray-500">
            If empty, the banner will start showing immediately.
          </Text>
        </View>

        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">End at (optional)</Text>
          <TouchableOpacity
            onPress={() => setShowEndDatePicker(true)}
            disabled={submitting}
            className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-3 flex-row items-center justify-between"
            style={{ opacity: submitting ? 0.5 : 1 }}
          >
            <Text className="text-sm text-gray-700">
              {endsAt ? new Date(endsAt).toLocaleString() : 'Pick a date'}
            </Text>
            <Icon name="calendar" size={16} color="#6b7280" />
          </TouchableOpacity>
          {endsAt && (
            <TouchableOpacity
              onPress={() => onEndsAtChange(null)}
              className="mt-2 flex-row items-center gap-1"
            >
              <Icon name="close" size={14} color="#6b7280" />
              <Text className="text-xs text-gray-600">Clear</Text>
            </TouchableOpacity>
          )}
          <Text className="mt-1 text-xs text-gray-500">
            If empty, the banner will keep showing until you disable it.
          </Text>
        </View>
      </View>

      {/* Internal Notes */}
      <View>
        <Text className="text-sm font-medium text-gray-700 mb-2">Internal Notes</Text>
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900 min-h-[80px]"
          placeholder="Optional notes about this advertisement (visible only in admin)."
          value={notes}
          onChangeText={onNotesChange}
          multiline
          textAlignVertical="top"
          editable={!submitting}
        />
      </View>

      {/* Date Pickers */}
      {showStartDatePicker && (
        <DatePicker
          modal
          open={true}
          date={startsAt || new Date()}
          mode="datetime"
          onConfirm={(selectedDate) => {
            setShowStartDatePicker(false);
            onStartsAtChange(selectedDate);
          }}
          onCancel={() => setShowStartDatePicker(false)}
          minimumDate={new Date()}
        />
      )}

      {showEndDatePicker && (
        <DatePicker
          modal
          open={true}
          date={endsAt || new Date()}
          mode="datetime"
          onConfirm={(selectedDate) => {
            setShowEndDatePicker(false);
            onEndsAtChange(selectedDate);
          }}
          onCancel={() => setShowEndDatePicker(false)}
          minimumDate={startsAt || new Date()}
        />
      )}
    </View>
  );
}


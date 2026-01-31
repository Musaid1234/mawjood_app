import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { BusinessFormData } from '../BusinessForm';
import axiosInstance from '../../../lib/axios';
import Toast from 'react-native-toast-message';

interface CRVerificationSectionProps {
  values: BusinessFormData;
  setFieldValue: (field: string, value: any) => void;
  handleBlur: (field: string) => void;
}

interface CRFullInfo {
  name: string;
  crNumber: string;
  status: { id: number; name: string };
  entityType: { formName: string };
  headquarterCityName?: string;
  activities?: Array<{ id: string; name: string }>;
  contactInfo?: {
    email?: string;
    websiteUrl?: string;
    phoneNo?: string;
  };
}

const CRVerificationSection: React.FC<CRVerificationSectionProps> = ({
  values,
  setFieldValue,
  handleBlur,
}) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    status: 'success' | 'error' | null;
    data?: CRFullInfo;
    message?: string;
  }>({ status: null });

  const handleVerify = async () => {
    const crNumber = values.crNumber?.trim();

    if (!crNumber) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please enter a CR number',
      });
      return;
    }

    if (!/^\d+$/.test(crNumber) || crNumber.trim() === '') {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'CR National Number must be a valid numeric value',
      });
      return;
    }

    setIsVerifying(true);
    setVerificationResult({ status: null });

    try {
      const response = await axiosInstance.get(`/api/cr/verify/full/${crNumber}`, {
        params: { language: 'ar' },
      });
      const result: CRFullInfo = response.data.data;

      if (result.status.id !== 1) {
        setVerificationResult({
          status: 'error',
          message: `Commercial Registration status: ${result.status.name}. Only active CRs can be verified.`,
        });
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: `CR Status: ${result.status.name}`,
        });
        return;
      }

      setVerificationResult({
        status: 'success',
        data: result,
        message: 'CR verified successfully',
      });

      // Auto-fill form fields
      if (result.name && !values.name) {
        setFieldValue('name', result.name);
      }

      if (result.contactInfo) {
        if (result.contactInfo.email && !values.email) {
          setFieldValue('email', result.contactInfo.email);
        }
        if (result.contactInfo.websiteUrl && !values.website) {
          setFieldValue('website', result.contactInfo.websiteUrl);
        }
        if (result.contactInfo.phoneNo && !values.phone) {
          const phoneNo = result.contactInfo.phoneNo.replace(/^(\+966|966|0)/, '');
          setFieldValue('phone', phoneNo);
        }
      }

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'CR verified successfully! Some fields have been auto-filled.',
      });
    } catch (error: any) {
      console.error('CR Verification Error:', error);
      setVerificationResult({
        status: 'error',
        message: error.response?.data?.message || error.message || 'Failed to verify CR number',
      });
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.message || error.message || 'Failed to verify CR number',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      <View className="flex-row items-center gap-3 mb-4">
        <View className="p-2 bg-green-50 rounded-lg">
          <Icon name="shield-check-outline" size={20} color="#16a34a" />
        </View>
        <View className="flex-1">
          <Text className="text-xl font-bold text-gray-900">CR Verification</Text>
          <Text className="text-sm text-gray-500 mt-1">
            Verify your business Commercial Registration (optional)
          </Text>
        </View>
      </View>

      <View className="space-y-4">
        {/* CR Number Input */}
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Commercial Registration National Number
          </Text>
          <View className="flex-row gap-3">
            <TextInput
              value={values.crNumber}
              onChangeText={(text) => {
                const value = text.replace(/\D/g, '');
                setFieldValue('crNumber', value);
                setVerificationResult({ status: null });
              }}
              onBlur={() => handleBlur('crNumber')}
              placeholder="Enter CR National Number (e.g., 700 for testing)"
              placeholderTextColor="#9ca3af"
              keyboardType="number-pad"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg"
              style={{ backgroundColor: '#fff' }}
            />
            <TouchableOpacity
              onPress={handleVerify}
              disabled={isVerifying || !values.crNumber || !/^\d+$/.test(values.crNumber)}
              className={`px-4 py-3 rounded-lg flex-row items-center justify-center min-w-[100px] ${
                isVerifying || !values.crNumber || !/^\d+$/.test(values.crNumber)
                  ? 'bg-gray-300'
                  : 'bg-[#1c4233]'
              }`}
              style={{
                backgroundColor:
                  isVerifying || !values.crNumber || !/^\d+$/.test(values.crNumber)
                    ? '#d1d5db'
                    : '#1c4233',
              }}
            >
              {isVerifying ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Icon name="shield-check" size={16} color="#fff" />
                  <Text className="text-white font-medium ml-1">Verify</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
          <Text className="mt-1 text-sm text-gray-500">
            Enter your Commercial Registration National Number to verify your business
          </Text>
        </View>

        {/* Verification Result */}
        {verificationResult.status && (
          <View
            className={`p-4 rounded-lg border ${
              verificationResult.status === 'success'
                ? 'bg-green-50 border-green-200'
                : 'bg-red-50 border-red-200'
            }`}
          >
            <View className="flex-row items-start gap-3">
              {verificationResult.status === 'success' ? (
                <Icon name="check-circle" size={20} color="#16a34a" />
              ) : (
                <Icon name="close-circle" size={20} color="#dc2626" />
              )}
              <View className="flex-1">
                <Text
                  className={`font-medium ${
                    verificationResult.status === 'success' ? 'text-green-900' : 'text-red-900'
                  }`}
                >
                  {verificationResult.message}
                </Text>
                {verificationResult.data && (
                  <View className="mt-3 space-y-2">
                    <Text className="text-sm text-green-700">
                      <Text className="font-medium">Business Name:</Text> {verificationResult.data.name}
                    </Text>
                    <Text className="text-sm text-green-700">
                      <Text className="font-medium">CR Number:</Text> {verificationResult.data.crNumber}
                    </Text>
                    <Text className="text-sm text-green-700">
                      <Text className="font-medium">Status:</Text> {verificationResult.data.status.name}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        )}

        {/* Info Notice */}
        <View className="flex-row items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <Icon name="information" size={20} color="#2563eb" />
          <View className="flex-1">
            <Text className="font-medium text-blue-700 mb-2">Why verify your CR?</Text>
            <View className="space-y-1">
              <Text className="text-sm text-blue-700">• Builds trust with customers</Text>
              <Text className="text-sm text-blue-700">• Auto-fills business information</Text>
              <Text className="text-sm text-blue-700">• Verified badge on your listing</Text>
              <Text className="text-sm text-blue-700">• Higher search ranking</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default CRVerificationSection;


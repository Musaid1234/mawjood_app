import React, { useState, useRef, useEffect } from 'react';
import { View, TextInput, TouchableOpacity, Modal, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { BusinessFormData, BusinessFormErrors } from '../BusinessForm';

interface ContactSectionProps {
  values: BusinessFormData;
  errors: BusinessFormErrors;
  touched: { [key: string]: boolean };
  setFieldValue: (field: string, value: any) => void;
  handleBlur: (field: string) => void;
}

const countryCodes = [
  { code: '+966', country: 'KSA' },
  { code: '+971', country: 'UAE' },
  { code: '+965', country: 'KUW' },
  { code: '+974', country: 'QAT' },
  { code: '+973', country: 'BHR' },
  { code: '+968', country: 'OMN' },
  { code: '+961', country: 'LBN' },
  { code: '+962', country: 'JOR' },
  { code: '+20', country: 'EGY' },
  { code: '+1', country: 'USA' },
  { code: '+44', country: 'GBR' },
  { code: '+91', country: 'IND' },
  { code: '+92', country: 'PAK' },
];

const ContactSection: React.FC<ContactSectionProps> = ({
  values,
  errors,
  touched,
  setFieldValue,
  handleBlur,
}) => {
  const [phoneCountryOpen, setPhoneCountryOpen] = useState(false);
  const [whatsappCountryOpen, setWhatsappCountryOpen] = useState(false);
  const [phoneSearch, setPhoneSearch] = useState('');
  const [whatsappSearch, setWhatsappSearch] = useState('');

  const filteredPhoneCountries = countryCodes.filter(
    (item) =>
      !phoneSearch ||
      item.country.toLowerCase().includes(phoneSearch.toLowerCase()) ||
      item.code.includes(phoneSearch)
  );

  const filteredWhatsappCountries = countryCodes.filter(
    (item) =>
      !whatsappSearch ||
      item.country.toLowerCase().includes(whatsappSearch.toLowerCase()) ||
      item.code.includes(whatsappSearch)
  );

  const selectedPhoneCountry = countryCodes.find(
    (item) => item.code === (values.phoneCountryCode || '+966')
  );
  const selectedWhatsappCountry = countryCodes.find(
    (item) => item.code === (values.whatsappCountryCode || '+966')
  );

  const handlePhoneChange = (text: string) => {
    const value = text.replace(/\D/g, '');
    if (value.length <= 15) {
      setFieldValue('phone', value);
    }
  };

  const handleWhatsAppChange = (text: string) => {
    const value = text.replace(/\D/g, '');
    if (value.length <= 15) {
      setFieldValue('whatsapp', value);
    }
  };

  const renderCountryItem = ({ item }: { item: typeof countryCodes[0] }) => (
    <TouchableOpacity
      onPress={() => {
        setFieldValue('phoneCountryCode', item.code);
        setPhoneCountryOpen(false);
        setPhoneSearch('');
      }}
      className="p-3 border-b border-gray-100"
    >
      <Text className="text-sm">{item.code} {item.country}</Text>
    </TouchableOpacity>
  );

  const renderWhatsappCountryItem = ({ item }: { item: typeof countryCodes[0] }) => (
    <TouchableOpacity
      onPress={() => {
        setFieldValue('whatsappCountryCode', item.code);
        setWhatsappCountryOpen(false);
        setWhatsappSearch('');
      }}
      className="p-3 border-b border-gray-100"
    >
      <Text className="text-sm">{item.code} {item.country}</Text>
    </TouchableOpacity>
  );

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      <View className="flex-row items-center gap-3 mb-4">
        <View className="p-2 bg-blue-50 rounded-lg">
          <Icon name="phone" size={20} color="#2563eb" />
        </View>
        <Text className="text-xl font-bold text-gray-900">Contact Information</Text>
      </View>

      <View className="space-y-4">
        {/* Email */}
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">
            <Icon name="email-outline" size={16} color="#6b7280" /> Email{' '}
            <Text className="text-red-500">*</Text>
          </Text>
          <TextInput
            value={values.email}
            onChangeText={(text) => setFieldValue('email', text)}
            onBlur={() => handleBlur('email')}
            placeholder="contact@business.com"
            placeholderTextColor="#9ca3af"
            keyboardType="email-address"
            autoCapitalize="none"
            className={`w-full px-4 py-3 border rounded-lg ${
              touched.email && errors.email ? 'border-red-500' : 'border-gray-300'
            }`}
            style={{
              borderColor: touched.email && errors.email ? '#ef4444' : '#d1d5db',
              backgroundColor: '#fff',
            }}
          />
          {touched.email && errors.email && (
            <Text className="mt-1 text-sm text-red-600">{errors.email}</Text>
          )}
        </View>

        {/* Phone */}
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">
            <Icon name="phone-outline" size={16} color="#6b7280" /> Phone{' '}
            <Text className="text-red-500">*</Text>
          </Text>
          <View
            className={`flex-row items-center border rounded-lg ${
              touched.phone && errors.phone ? 'border-red-500' : 'border-gray-300'
            }`}
            style={{
              borderColor: touched.phone && errors.phone ? '#ef4444' : '#d1d5db',
            }}
          >
            <TouchableOpacity
              onPress={() => setPhoneCountryOpen(true)}
              className="px-3 py-3 border-r border-gray-300"
              style={{ minWidth: 100 }}
            >
              <Text className="text-xs text-gray-700">
                {selectedPhoneCountry ? `${selectedPhoneCountry.code} ${selectedPhoneCountry.country}` : '+966 KSA'}
              </Text>
            </TouchableOpacity>
            <TextInput
              value={values.phone}
              onChangeText={handlePhoneChange}
              onBlur={() => handleBlur('phone')}
              placeholder="Enter 9-15 digits"
              placeholderTextColor="#9ca3af"
              keyboardType="phone-pad"
              maxLength={15}
              className="flex-1 px-4 py-3"
              style={{ backgroundColor: '#fff' }}
            />
          </View>
          {touched.phone && errors.phone && (
            <Text className="mt-1 text-sm text-red-600">{errors.phone}</Text>
          )}
          {!errors.phone && values.phone && (
            <Text className="mt-1 text-xs text-gray-500">
              {values.phone.length} digit{values.phone.length !== 1 ? 's' : ''} (9-15 required)
            </Text>
          )}
        </View>

        {/* WhatsApp */}
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">
            <Icon name="message-text-outline" size={16} color="#6b7280" /> WhatsApp
          </Text>
          <View
            className={`flex-row items-center border rounded-lg ${
              touched.whatsapp && errors.whatsapp ? 'border-red-500' : 'border-gray-300'
            }`}
            style={{
              borderColor: touched.whatsapp && errors.whatsapp ? '#ef4444' : '#d1d5db',
            }}
          >
            <TouchableOpacity
              onPress={() => setWhatsappCountryOpen(true)}
              className="px-3 py-3 border-r border-gray-300"
              style={{ minWidth: 100 }}
            >
              <Text className="text-xs text-gray-700">
                {selectedWhatsappCountry ? `${selectedWhatsappCountry.code} ${selectedWhatsappCountry.country}` : '+966 KSA'}
              </Text>
            </TouchableOpacity>
            <TextInput
              value={values.whatsapp}
              onChangeText={handleWhatsAppChange}
              onBlur={() => handleBlur('whatsapp')}
              placeholder="Enter 9-15 digits (optional)"
              placeholderTextColor="#9ca3af"
              keyboardType="phone-pad"
              maxLength={15}
              className="flex-1 px-4 py-3"
              style={{ backgroundColor: '#fff' }}
            />
          </View>
          {touched.whatsapp && errors.whatsapp && (
            <Text className="mt-1 text-sm text-red-600">{errors.whatsapp}</Text>
          )}
          {!errors.whatsapp && values.whatsapp && (
            <Text className="mt-1 text-xs text-gray-500">
              {values.whatsapp.length} digit{values.whatsapp.length !== 1 ? 's' : ''} (9-15 required)
            </Text>
          )}
        </View>

        {/* Website */}
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">
            <Icon name="web" size={16} color="#6b7280" /> Website
          </Text>
          <TextInput
            value={values.website}
            onChangeText={(text) => setFieldValue('website', text)}
            onBlur={() => handleBlur('website')}
            placeholder="https://yourwebsite.com"
            placeholderTextColor="#9ca3af"
            keyboardType="url"
            autoCapitalize="none"
            className={`w-full px-4 py-3 border rounded-lg ${
              touched.website && errors.website ? 'border-red-500' : 'border-gray-300'
            }`}
            style={{
              borderColor: touched.website && errors.website ? '#ef4444' : '#d1d5db',
              backgroundColor: '#fff',
            }}
          />
          {touched.website && errors.website && (
            <Text className="mt-1 text-sm text-red-600">{errors.website}</Text>
          )}
        </View>
      </View>

      {/* Phone Country Modal */}
      <Modal
        visible={phoneCountryOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setPhoneCountryOpen(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[60%]">
            <View className="p-4 border-b border-gray-200">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-lg font-bold text-gray-900">Select Country Code</Text>
                <TouchableOpacity onPress={() => setPhoneCountryOpen(false)}>
                  <Icon name="close" size={24} color="#6b7280" />
                </TouchableOpacity>
              </View>
              <View className="flex-row items-center bg-gray-100 rounded-lg px-3">
                <Icon name="magnify" size={20} color="#9ca3af" />
                <TextInput
                  value={phoneSearch}
                  onChangeText={setPhoneSearch}
                  placeholder="Search country or code..."
                  placeholderTextColor="#9ca3af"
                  className="flex-1 py-2 px-2 text-gray-900"
                />
              </View>
            </View>
            <FlatList
              data={filteredPhoneCountries}
              keyExtractor={(item) => item.code}
              renderItem={renderCountryItem}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          </View>
        </View>
      </Modal>

      {/* WhatsApp Country Modal */}
      <Modal
        visible={whatsappCountryOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setWhatsappCountryOpen(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[60%]">
            <View className="p-4 border-b border-gray-200">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-lg font-bold text-gray-900">Select Country Code</Text>
                <TouchableOpacity onPress={() => setWhatsappCountryOpen(false)}>
                  <Icon name="close" size={24} color="#6b7280" />
                </TouchableOpacity>
              </View>
              <View className="flex-row items-center bg-gray-100 rounded-lg px-3">
                <Icon name="magnify" size={20} color="#9ca3af" />
                <TextInput
                  value={whatsappSearch}
                  onChangeText={setWhatsappSearch}
                  placeholder="Search country or code..."
                  placeholderTextColor="#9ca3af"
                  className="flex-1 py-2 px-2 text-gray-900"
                />
              </View>
            </View>
            <FlatList
              data={filteredWhatsappCountries}
              keyExtractor={(item) => item.code}
              renderItem={renderWhatsappCountryItem}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ContactSection;


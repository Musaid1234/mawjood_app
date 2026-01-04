import React, { useState } from 'react';
import { View, TouchableOpacity, Modal, FlatList } from 'react-native';
import { Text } from './Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTranslation, languages } from '../TranslationWrapper';

export const LanguageSwitcher: React.FC = () => {
  const { currentLanguage, changeLanguage } = useTranslation();
  const [modalVisible, setModalVisible] = useState(false);

  const currentLang = languages.find(lang => lang.code === currentLanguage) || languages[0];

  const handleLanguageSelect = (langCode: string) => {
    console.log('[LanguageSwitcher] Language selected:', langCode);
    changeLanguage(langCode);
    setModalVisible(false);
    console.log('[LanguageSwitcher] Language changed, modal closed');
  };

  return (
    <>
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        className="flex-row items-center gap-1 px-2 py-1 rounded-md bg-gray-100"
      >
        <Icon name="translate" size={18} color="#666666" />
        <Text className="text-gray-700 text-xs font-medium">
          {currentLang.code.toUpperCase()}
        </Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          className="flex-1 bg-black/50 justify-end"
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View className="bg-white rounded-t-3xl max-h-[80%]">
            <View className="px-4 py-4 border-b border-gray-200">
              <View className="flex-row justify-between items-center">
                <Text className="text-lg font-bold text-gray-800">Select Language</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Icon name="close" size={24} color="#666666" />
                </TouchableOpacity>
              </View>
            </View>

            <FlatList
              data={languages}
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => handleLanguageSelect(item.code)}
                  className={`px-4 py-4 flex-row justify-between items-center ${
                    currentLanguage === item.code ? 'bg-primary/10' : ''
                  }`}
                >
                  <View className="flex-1 flex-row items-center">
                    <Text style={{ fontSize: 20, marginRight: 8 }}>{item.flag}</Text>
                    <Text className={`text-base font-medium ${currentLanguage === item.code ? 'text-primary' : 'text-gray-800'}`}>
                      {item.name}
                    </Text>
                  </View>
                  {currentLanguage === item.code && (
                    <Icon name="check-circle" size={24} color="#1c4233" />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};


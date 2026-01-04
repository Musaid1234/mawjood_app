import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/Ionicons';
import { LanguageSwitcher } from '../common/LanguageSwitcher';

interface AccountMenuItem {
  id: string;
  title: string;
  icon: string;
  onPress: () => void;
  section?: string;
  isLanguageSwitcher?: boolean;
}

interface AccountMenuProps {
  items: AccountMenuItem[];
}

export const AccountMenu: React.FC<AccountMenuProps> = ({ items }) => {
  // Group items by section
  const groupedItems = items.reduce((acc, item) => {
    const section = item.section || 'Account';
    if (!acc[section]) {
      acc[section] = [];
    }
    acc[section].push(item);
    return acc;
  }, {} as Record<string, AccountMenuItem[]>);

  const sections = Object.keys(groupedItems);

  return (
    <View className="mt-6">
      {sections.map((section, sectionIndex) => (
        <View key={section} className={sectionIndex > 0 ? 'mt-6' : ''}>
          {/* Section Header */}
          <View className="px-4 mb-2">
            <Text className="text-sm font-semibold text-gray-500 uppercase">
              {section}
            </Text>
          </View>
          
          {/* Section Items */}
          <View className="bg-white mx-4 rounded-xl overflow-hidden">
            {groupedItems[section].map((item, index) => (
              <View key={item.id}>
                {item.isLanguageSwitcher ? (
                  <View className="px-5 py-4">
                    <View className="flex-row items-center mb-2">
                      <View className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center">
                        <Icon name={item.icon} size={20} color="#1c4233" />
                      </View>
                      <Text className="flex-1 text-gray-900 text-base font-medium ml-4">
                        {item.title}
                      </Text>
                    </View>
                    <View className="ml-14">
                      <LanguageSwitcher />
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity
                    onPress={item.onPress}
                    className="flex-row items-center px-5 py-4"
                  >
                    <View className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center">
                      <Icon name={item.icon} size={20} color="#1c4233" />
                    </View>
                    <Text className="flex-1 text-gray-900 text-base font-medium ml-4">
                      {item.title}
                    </Text>
                    <Icon name="chevron-forward" size={20} color="#9CA3AF" />
                  </TouchableOpacity>
                )}
                {index < groupedItems[section].length - 1 && (
                  <View className="h-px bg-gray-200 ml-20" />
                )}
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
};

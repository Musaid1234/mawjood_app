import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../constant/colors';
import { RootTabParamList } from './types';

// Screens
import HomeScreen from '../screens/HomeScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import FavouritesScreen from '../screens/FavouritesScreen';
import BlogsScreen from '../screens/BlogsScreen';
import AccountScreen from '../screens/AccountScreen';

const Tab = createBottomTabNavigator<RootTabParamList>();

// Custom Tab Label Component for better active state visibility
const CustomTabLabel = ({ label, focused }: { label: string; focused: boolean }) => {
  return (
    <Text
      style={[
        styles.tabLabel,
        focused && styles.tabLabelActive,
      ]}
    >
      {label}
    </Text>
  );
};

// Custom Tab Button Component for better active state visibility
const CustomTabButton = ({ children, onPress, accessibilityState }: any) => {
  const focused = accessibilityState?.selected;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.tabButton,
        focused && styles.tabButtonActive,
      ]}
    >
      {children}
    </TouchableOpacity>
  );
};

const BottomTabNavigator = () => {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color }) => {
          let iconName: string;

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Categories':
              iconName = focused ? 'view-grid' : 'view-grid-outline';
              break;
            case 'Favourites':
              iconName = focused ? 'heart' : 'heart-outline';
              break;
            case 'Blogs':
              iconName = focused ? 'compass' : 'compass-outline';
              break;
            case 'Account':
              iconName = focused ? 'account' : 'account-outline';
              break;
            default:
              iconName = 'circle-outline';
          }

          return (
            <Icon
              name={iconName}
              size={focused ? 28 : 22}
              color={color}
            />
          );
        },
        tabBarActiveTintColor: '#ffffff', // White for active icons on dark primary background
        tabBarInactiveTintColor: 'rgba(255, 255, 255, 0.4)', // More transparent for inactive icons
        tabBarButton: (props) => <CustomTabButton {...props} />,
        tabBarStyle: {
          backgroundColor: Colors.primary,
          height: 64 + insets.bottom,
          paddingBottom: insets.bottom + 6,
          paddingTop: 6,
          borderTopWidth: 0,
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          elevation: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.15,
          shadowRadius: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginBottom: 2,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={({ route }) => ({
          tabBarLabel: ({ focused }) => (
            <CustomTabLabel label="Home" focused={focused} />
          ),
        })}
      />

      <Tab.Screen
        name="Categories"
        component={CategoriesScreen}
        options={({ route }) => ({
          tabBarLabel: ({ focused }) => (
            <CustomTabLabel label="Categories" focused={focused} />
          ),
        })}
      />

      <Tab.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={({ route }) => ({
          tabBarLabel: ({ focused }) => (
            <CustomTabLabel label="Favourites" focused={focused} />
          ),
        })}
      />

      <Tab.Screen
        name="Blogs"
        component={BlogsScreen}
        options={({ route }) => ({
          tabBarLabel: ({ focused }) => (
            <CustomTabLabel label="Explore" focused={focused} />
          ),
        })}
      />

      <Tab.Screen
        name="Account"
        component={AccountScreen}
        options={({ route }) => ({
          tabBarLabel: ({ focused }) => (
            <CustomTabLabel label="Account" focused={focused} />
          ),
        })}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 12,
    marginHorizontal: 4,
  },
  tabButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 12,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
    color: 'rgba(255, 255, 255, 0.4)',
  },
  tabLabelActive: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
});

export default BottomTabNavigator;

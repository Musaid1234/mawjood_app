import React from 'react';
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
              iconName = focused ? 'newspaper' : 'newspaper-variant-outline';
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
              size={focused ? 26 : 24}
              color={color}
            />
          );
        },
        tabBarActiveTintColor: '#ffffff', // White for active icons on dark primary background
        tabBarInactiveTintColor: 'rgba(255, 255, 255, 0.6)', // Semi-transparent white for inactive icons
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
          color: '#ffffff', // White text labels for dark background
        },
        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: 'Home' }}
      />

      <Tab.Screen
        name="Categories"
        component={CategoriesScreen}
        options={{ tabBarLabel: 'Categories' }}
      />

      <Tab.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={{ tabBarLabel: 'Favourites' }}
      />

      <Tab.Screen
        name="Blogs"
        component={BlogsScreen}
        options={{ tabBarLabel: 'Blogs' }}
      />

      <Tab.Screen
        name="Account"
        component={AccountScreen}
        options={{ tabBarLabel: 'Account' }}
      />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;

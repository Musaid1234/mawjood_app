import React from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { Text } from '../components/common/Text';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { useAuthStore } from '../store/authStore';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { RootStackParamList, RootTabParamList } from '../navigation/types';
import { AccountHeader, AccountMenu } from '../components/account';

type NavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<RootTabParamList, 'Account'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const guestUser = {
  id: 'guest',
  email: 'Sign in to continue',
  phone: '',
  firstName: 'Guest',
  lastName: 'User',
  role: 'USER' as const,
  status: 'INACTIVE' as const,
  avatar: null,
  emailVerified: false,
  phoneVerified: false,
  createdAt: '',
  updatedAt: '',
};

const AccountScreen = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigation = useNavigation<NavigationProp>();

  const handleLogout = () => {
    logout();
    Toast.show({
      type: 'success',
      text1: 'Logged Out',
      text2: 'You have been successfully logged out',
    });
  };

  if (!isAuthenticated || !user) {
    return (
      <View className="flex-1 bg-primary-50">
        <AccountHeader user={guestUser} />
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
          <View className="px-6 py-12 items-center">
            <Icon name="person-outline" size={64} color="#1c4233" />
            <Text className="text-2xl font-bold text-gray-900 mt-4">Welcome to Mawjood</Text>
            <Text className="text-gray-600 text-center mt-3 mb-8 text-base">
              Login or create an account to access all features
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Auth')}
              className="bg-primary py-4 px-12 rounded-xl w-full"
            >
              <Text className="text-white text-center font-bold text-base">Login / Sign Up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  // Get menu items based on user role
  const getMenuItems = () => {
    const isAdmin = user.role === 'ADMIN';
    const isBusinessOwner = user.role === 'BUSINESS_OWNER';
    const isRegularUser = user.role === 'USER';

    if (isAdmin) {
      // Admin menu items
      return [
        { id: 'admin-1', title: 'Dashboard', icon: 'grid-outline', onPress: () => navigation.navigate('AdminDashboard'), section: 'Admin' },
        { id: 'admin-2', title: 'Users', icon: 'people-outline', onPress: () => navigation.navigate('AdminUsers'), section: 'Admin' },
        { id: 'admin-3', title: 'Businesses', icon: 'business-outline', onPress: () => navigation.navigate('AdminBusinesses'), section: 'Admin' },
        { id: 'admin-4', title: 'Reviews', icon: 'star-outline', onPress: () => navigation.navigate('AdminReviews'), section: 'Admin' },
        { id: 'admin-5', title: 'Categories', icon: 'folder-outline', onPress: () => navigation.navigate('AdminCategories'), section: 'Admin' },
        { id: 'admin-6', title: 'Locations', icon: 'location-outline', onPress: () => navigation.navigate('AdminLocations'), section: 'Admin' },
        { id: 'admin-7', title: 'Blogs', icon: 'document-text-outline', onPress: () => navigation.navigate('AdminBlogs'), section: 'Admin' },
        { id: 'admin-8', title: 'Tourist Places', icon: 'map-outline', onPress: () => navigation.navigate('AdminTouristPlaces'), section: 'Admin' },
        { id: 'admin-9', title: 'Transactions', icon: 'card-outline', onPress: () => navigation.navigate('AdminTransactions'), section: 'Admin' },
        { id: 'admin-10', title: 'Subscription Plans', icon: 'pricetag-outline', onPress: () => navigation.navigate('AdminSubscriptions'), section: 'Admin' },
        { id: 'admin-11', title: 'Advertisements', icon: 'megaphone-outline', onPress: () => navigation.navigate('AdminAdvertisements'), section: 'Admin' },
        { id: 'admin-12', title: 'Enquiries', icon: 'chatbubbles-outline', onPress: () => navigation.navigate('AdminEnquiries'), section: 'Admin' },
        { id: 'admin-13', title: 'My Profile', icon: 'person-outline', onPress: () => navigation.navigate('Profile'), section: 'Account' },
        { id: 'admin-14', title: 'Favourites', icon: 'heart-outline', onPress: () => navigation.navigate('Favourites'), section: 'Account' },
        { id: 'admin-15', title: 'My Enquiries', icon: 'paper-plane-outline', onPress: () => navigation.navigate('MyEnquiries'), section: 'Account' },
        { id: 'admin-16', title: 'Language', icon: 'language-outline', onPress: () => {}, section: 'Account', isLanguageSwitcher: true },
        { id: 'admin-17', title: 'Notifications', icon: 'notifications-outline', onPress: () => navigation.navigate('Notifications'), section: 'Account' },
        { id: 'admin-18', title: 'Help & Support', icon: 'help-circle-outline', onPress: () => {}, section: 'Account' },
        { id: 'admin-19', title: 'About', icon: 'information-circle-outline', onPress: () => {}, section: 'Account' },
      ];
    } else if (isBusinessOwner) {
      // Business Owner menu items
      return [
        { id: 'business-1', title: 'Dashboard', icon: 'grid-outline', onPress: () => navigation.navigate('Dashboard'), section: 'Business' },
        { id: 'business-2', title: 'My Listings', icon: 'business-outline', onPress: () => navigation.navigate('MyListings'), section: 'Business' },
        { id: 'business-3', title: 'Services', icon: 'briefcase-outline', onPress: () => navigation.navigate('Services'), section: 'Business' },
        { id: 'business-4', title: 'Reviews', icon: 'star-outline', onPress: () => navigation.navigate('Reviews'), section: 'Business' },
        { id: 'business-5', title: 'Enquiries', icon: 'chatbubbles-outline', onPress: () => navigation.navigate('Enquiries'), section: 'Business' },
        { id: 'business-6', title: 'Transactions/Billing', icon: 'receipt-outline', onPress: () => navigation.navigate('Transactions'), section: 'Business' },
        { id: 'business-7', title: 'Subscriptions', icon: 'card-outline', onPress: () => navigation.navigate('Subscriptions'), section: 'Business' },
        { id: 'business-8', title: 'Favourites', icon: 'heart-outline', onPress: () => navigation.navigate('Favourites'), section: 'Account' },
        { id: 'business-9', title: 'My Profile', icon: 'person-outline', onPress: () => navigation.navigate('Profile'), section: 'Account' },
        { id: 'business-10', title: 'My Enquiries', icon: 'paper-plane-outline', onPress: () => navigation.navigate('MyEnquiries'), section: 'Account' },
        { id: 'business-11', title: 'Language', icon: 'language-outline', onPress: () => {}, section: 'Account', isLanguageSwitcher: true },
        { id: 'business-12', title: 'Notifications', icon: 'notifications-outline', onPress: () => navigation.navigate('Notifications'), section: 'Account' },
        { id: 'business-13', title: 'Help & Support', icon: 'help-circle-outline', onPress: () => {}, section: 'Account' },
        { id: 'business-14', title: 'About', icon: 'information-circle-outline', onPress: () => {}, section: 'Account' },
      ];
    } else {
      // Regular User menu items
      return [
        { id: 'user-1', title: 'My Profile', icon: 'person-outline', onPress: () => navigation.navigate('Profile'), section: 'Account' },
        { id: 'user-2', title: 'Favourites', icon: 'heart-outline', onPress: () => navigation.navigate('Favourites'), section: 'Account' },
        { id: 'user-3', title: 'My Reviews', icon: 'star-outline', onPress: () => {}, section: 'Account' },
        { id: 'user-4', title: 'My Enquiries', icon: 'message-square-outline', onPress: () => navigation.navigate('MyEnquiries'), section: 'Account' },
        { id: 'user-5', title: 'Language', icon: 'language-outline', onPress: () => {}, section: 'Account', isLanguageSwitcher: true },
        { id: 'user-6', title: 'Notifications', icon: 'notifications-outline', onPress: () => navigation.navigate('Notifications'), section: 'Account' },
        { id: 'user-7', title: 'Help & Support', icon: 'help-circle-outline', onPress: () => {}, section: 'Account' },
        { id: 'user-8', title: 'About', icon: 'information-circle-outline', onPress: () => {}, section: 'Account' },
      ];
    }
  };

  const menuItems = getMenuItems();

  return (
    <View className="flex-1 bg-primary-50">
      <AccountHeader user={user} />
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <AccountMenu items={menuItems} />
        <View className="px-4 mt-6">
          <TouchableOpacity
            onPress={handleLogout}
            className="bg-red-500 py-4 rounded-xl flex-row items-center justify-center"
          >
            <Icon name="log-out-outline" size={20} color="#fff" />
            <Text className="text-white font-bold text-base ml-2">Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default AccountScreen;


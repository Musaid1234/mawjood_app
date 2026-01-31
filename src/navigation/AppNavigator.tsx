import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BottomTabNavigator from './BottomTabNavigator';
import { RootStackParamList } from './types';
import CategoryDetailsScreen from '../screens/CategoryDetailsScreen';
import BusinessDetailScreen from '../screens/BusinessDetailScreen';
import BlogDetailScreen from '../screens/BlogDetailScreen';
import DashboardScreen from '../screens/DashboardScreen';
import AuthScreen from '../screens/AuthScreen';
import BusinessesScreen from '../screens/BusinessesScreen';
import MyListingScreen from '../screens/MyListingScreen';
import ServicesScreen from '../screens/ServicesScreen';
import ReviewScreen from '../screens/ReviewScreen';
import EnquiriesScreen from '../screens/EnquiriesScreen';
import TransactionScreen from '../screens/TransactionScreen';
import SubscriptionScreen from '../screens/SubscriptionScreen';
import ProfileScreen from '../screens/ProfileScreen';
import NotificationScreen from '../screens/NotificationScreen';
import MyEnquiriesScreen from '../screens/MyEnquiriesScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import AdminUsersScreen from '../screens/AdminUsersScreen';
import AdminBusinessesScreen from '../screens/AdminBusinessesScreen';
import AdminReviewScreen from '../screens/AdminReviewScreen';
import AdminCategoriesScreen from '../screens/AdminCategoriesScreen';
import AdminLocationScreen from '../screens/AdminLocationScreen';
import AdminBlogsScreen from '../screens/AdminBlogsScreen';
import AdminBlogAddScreen from '../screens/AdminBlogAddScreen';
import AdminBlogEditScreen from '../screens/AdminBlogEditScreen';
import AdminTouristPlacesScreen from '../screens/AdminTouristPlacesScreen';
import AdminTouristPlaceAddScreen from '../screens/AdminTouristPlaceAddScreen';
import AdminTouristPlaceEditScreen from '../screens/AdminTouristPlaceEditScreen';
import AdminTransactionScreen from '../screens/AdminTransactionScreen';
import AdminSubscriptionScreen from '../screens/AdminSubscriptionScreen';
import AdminAdvertisementScreen from '../screens/AdminAdvertisementScreen';
import AdminEnquiriesScreen from '../screens/AdminEnquiriesScreen';
import AddBusinessScreen from '../screens/AddBusinessScreen';
import EditBusinessScreen from '../screens/EditBusinessScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={BottomTabNavigator} />
        <Stack.Screen 
          name="Auth" 
          component={AuthScreen}
          options={{ 
            presentation: 'modal',
            animation: 'slide_from_bottom'
          }}
        />
        <Stack.Screen name="CategoryDetails" component={CategoryDetailsScreen} />
        <Stack.Screen name="BusinessDetails" component={BusinessDetailScreen} />
        <Stack.Screen name="BlogDetails" component={BlogDetailScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="BusinessesList" component={BusinessesScreen} />
        <Stack.Screen name="MyListings" component={MyListingScreen} />
        <Stack.Screen name="Services" component={ServicesScreen} />
        <Stack.Screen name="Reviews" component={ReviewScreen} />
        <Stack.Screen name="Enquiries" component={EnquiriesScreen} />
        <Stack.Screen name="Transactions" component={TransactionScreen} />
        <Stack.Screen name="Subscriptions" component={SubscriptionScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Notifications" component={NotificationScreen} />
        <Stack.Screen name="MyEnquiries" component={MyEnquiriesScreen} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
        <Stack.Screen name="AdminUsers" component={AdminUsersScreen} />
        <Stack.Screen name="AdminBusinesses" component={AdminBusinessesScreen} />
        <Stack.Screen name="AdminReviews" component={AdminReviewScreen} />
        <Stack.Screen name="AdminCategories" component={AdminCategoriesScreen} />
        <Stack.Screen name="AdminLocations" component={AdminLocationScreen} />
        <Stack.Screen name="AdminBlogs" component={AdminBlogsScreen} />
        <Stack.Screen name="AdminBlogAdd" component={AdminBlogAddScreen} />
        <Stack.Screen name="AdminBlogEdit" component={AdminBlogEditScreen} />
        <Stack.Screen name="AdminTouristPlaces" component={AdminTouristPlacesScreen} />
        <Stack.Screen name="AdminTouristPlaceAdd" component={AdminTouristPlaceAddScreen} />
        <Stack.Screen name="AdminTouristPlaceEdit" component={AdminTouristPlaceEditScreen} />
        <Stack.Screen name="AdminTransactions" component={AdminTransactionScreen} />
        <Stack.Screen name="AdminSubscriptions" component={AdminSubscriptionScreen} />
        <Stack.Screen name="AdminAdvertisements" component={AdminAdvertisementScreen} />
        <Stack.Screen name="AdminEnquiries" component={AdminEnquiriesScreen} />
        <Stack.Screen name="AddBusiness" component={AddBusinessScreen} />
        <Stack.Screen name="EditBusiness" component={EditBusinessScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;


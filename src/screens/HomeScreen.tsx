import React, { useEffect, useState, useRef } from 'react';
import { ScrollView, View, TouchableOpacity, StatusBar } from 'react-native';
import { useCityStore } from '../store/cityStore';
import { Header } from '../components/common/Header';
import { SearchSuggestions } from '../components/common/SearchSuggestions';
import { CategoriesSection } from '../components/home/CategoriesSection';
import { TrendingPopularSection } from '../components/home/TrendingPopularSection';
import { BlogsSection } from '../components/home/BlogsSection';
import { AdvertisementBanner } from '../components/home/AdvertisementBanner';
import { TrendingSearchesSection } from '../components/home/TrendingSearchesSection';
import { TouristPlacesSection } from '../components/home/TouristPlacesSection';
import { CitySelector } from '../components/home/CitySelector';
import { FeaturedServices } from '../components/home/FeaturedServices';
import { Category } from '../services/category.service';
import { Business, businessService } from '../services/business.service';
import { Blog } from '../services/blog.service';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, RootTabParamList } from '../navigation/types';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { detectLocation } from '../utils/locationUtils';

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<RootTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const HomeScreen = () => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [showCitySelector, setShowCitySelector] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState<{
    categories: any[];
    businesses: any[];
  }>({ categories: [], businesses: [] });
  const [searchLoading, setSearchLoading] = useState(false);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { selectedCity, selectedLocation, fetchCities } = useCityStore();
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const hasRequestedLocation = useRef(false);

  useEffect(() => {
    fetchCities();
  }, []);

  // Automatically request location permission and detect location on app startup
  useEffect(() => {
    // Only request location if no location is already selected and we haven't requested it yet
    if (!hasRequestedLocation.current && !selectedLocation && !selectedCity) {
      hasRequestedLocation.current = true;
      
      // Small delay to ensure cities are loaded first
      const timer = setTimeout(() => {
        detectLocation((error) => {
          // Silently handle errors - user can manually select location if needed
          console.log('Auto location detection:', error);
        });
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [selectedLocation, selectedCity]);

  // Debounced search suggestions
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (searchQuery.length < 2) {
      setSearchSuggestions({ categories: [], businesses: [] });
      setShowSuggestions(false);
      return;
    }

    searchTimeoutRef.current = setTimeout(async () => {
      try {
        setSearchLoading(true);
        const cityId = selectedLocation?.id || selectedCity?.id || '';
        const results = await businessService.unifiedSearch(searchQuery, cityId, 5);
        setSearchSuggestions({
          categories: results.categories || [],
          businesses: results.businesses || [],
        });
        setShowSuggestions(true);
      } catch (error) {
        console.error('Error fetching search suggestions:', error);
        setSearchSuggestions({ categories: [], businesses: [] });
      } finally {
        setSearchLoading(false);
      }
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery, selectedCity?.id, selectedLocation?.id]);

  const handleCategoryPress = (category: Category) => {
    navigation.navigate('CategoryDetails', {
      categoryId: category.id,
      categorySlug: category.slug,
    });
  };

  const handleBusinessPress = (business: Business) => {
    navigation.navigate('BusinessDetails', {
      businessId: business.id,
      businessSlug: business.slug,
    });
  };

  const handleBlogPress = (blog: Blog) => {
    navigation.navigate('BlogDetails', {
      blogId: blog.id,
      blogSlug: blog.slug,
    });
  };

  const handleSeeAllCategories = () => {
    navigation.navigate('Categories');
  };

  const handleSeeAllBusinesses = () => {
    navigation.navigate('BusinessesList');
  };

  const handleSeeAllBlogs = () => {
    navigation.navigate('Blogs');
  };

  const handleSearch = () => {
    if (searchQuery.trim().length >= 2) {
      // Navigate to search results page or handle search
      console.log('Search:', searchQuery);
      // TODO: Implement search navigation
    }
  };

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    if (text.length >= 2) {
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleCategorySuggestionPress = (slug: string) => {
    navigation.navigate('CategoryDetails', {
      categoryId: '', // Will be fetched by slug
      categorySlug: slug,
    });
    setSearchQuery('');
    setShowSuggestions(false);
  };

  const handleBusinessSuggestionPress = (slug: string) => {
    navigation.navigate('BusinessDetails', {
      businessId: '', // Will be fetched by slug
      businessSlug: slug,
    });
    setSearchQuery('');
    setShowSuggestions(false);
  };

  const handleUserAvatarPress = () => {
    navigation.navigate('Account');
  };

  const handleNotificationPress = () => {
    // Check authentication is handled in Header component
    navigation.navigate('Notifications');
  };

  const headerSticky = false; // Set to true to make header sticky

  return (
    <View className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      {/* Header - Conditionally sticky */}
      {headerSticky ? (
        <View className="relative">
          <Header
            showSearch
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            onSearchSubmit={handleSearch}
            searchPlaceholder="Search services or businesses near you"
            showCitySelector
            selectedCity={selectedLocation?.name || selectedCity?.name}
            onCityPress={() => setShowCitySelector(true)}
            showUserAvatar
            onUserAvatarPress={handleUserAvatarPress}
            showNotifications
            onNotificationPress={handleNotificationPress}
            showLogo
            sticky={true}
          />
          {/* Search Suggestions - Overlay when sticky */}
          {showSuggestions && searchQuery.length >= 2 && (
            <View className="absolute top-full left-0 right-0 z-50 px-4 mt-2">
              <SearchSuggestions
                visible={showSuggestions && searchQuery.length >= 2}
                categories={searchSuggestions.categories}
                businesses={searchSuggestions.businesses}
                loading={searchLoading}
                searchQuery={searchQuery}
                onCategoryPress={handleCategorySuggestionPress}
                onBusinessPress={handleBusinessSuggestionPress}
                onClose={() => setShowSuggestions(false)}
              />
            </View>
          )}
        </View>
      ) : null}

      {/* Scrollable Content */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {/* Header - Inside ScrollView when not sticky */}
        {!headerSticky && (
          <View className="relative">
            <Header
              showSearch
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
              onSearchSubmit={handleSearch}
              searchPlaceholder="Search services or businesses near you"
              showCitySelector
              selectedCity={selectedLocation?.name || selectedCity?.name}
              onCityPress={() => setShowCitySelector(true)}
              showUserAvatar
              onUserAvatarPress={handleUserAvatarPress}
              showNotifications
              onNotificationPress={handleNotificationPress}
              showLogo
              sticky={false}
            />
          </View>
        )}

        {/* Categories Section - 4x4 Grid like Justdial (15 categories + Show More) */}
        <CategoriesSection
          onCategoryPress={handleCategoryPress}
          onSeeAll={handleSeeAllCategories}
          limit={15}
          variant="compact-grid"
          showHeader={false}
        />

        {/* Advertisement Banner */}
        <AdvertisementBanner adType="HOMEPAGE" />

        {/* Featured Services from Site Settings */}
        <FeaturedServices
          onCategoryPress={handleCategorySuggestionPress}
        />

        {/* Trending & Popular Businesses Section (Combined) */}
        <TrendingPopularSection
          onBusinessPress={handleBusinessPress}
          onSeeAll={handleSeeAllBusinesses}
        />

        {/* Trending Searches Near You */}
        <TrendingSearchesSection />

        {/* Top Tourist Places */}
        <TouristPlacesSection />

        {/* Blogs Section (Now scrollable) */}
        <BlogsSection
          onBlogPress={handleBlogPress}
          onSeeAll={handleSeeAllBlogs}
        />
      </ScrollView>

      {/* Search Suggestions - Overlay (outside ScrollView) */}
      {showSuggestions && searchQuery.length >= 2 && (
        <View 
          className="absolute left-0 right-0 z-50 px-4" 
          style={{ 
            top: headerSticky ? 100 : 100,
          }}
        >
          <SearchSuggestions
            visible={showSuggestions && searchQuery.length >= 2}
            categories={searchSuggestions.categories}
            businesses={searchSuggestions.businesses}
            loading={searchLoading}
            searchQuery={searchQuery}
            onCategoryPress={handleCategorySuggestionPress}
            onBusinessPress={handleBusinessSuggestionPress}
            onClose={() => setShowSuggestions(false)}
          />
        </View>
      )}

      {/* City Selector Modal */}
      {showCitySelector && (
        <CitySelector
          visible={showCitySelector}
          onClose={() => setShowCitySelector(false)}
        />
      )}
    </View>
  );
};

export default HomeScreen;
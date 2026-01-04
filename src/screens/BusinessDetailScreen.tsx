import React, { useState, useEffect, useRef } from 'react';
import { View, ScrollView, StatusBar, Share } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import { Text } from '../components/common/Text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { RootStackParamList } from '../navigation/types';
import { businessService, Business } from '../services/business.service';
import BusinessImageGallery from '../components/business/BusinessImageGallery';
import BusinessInfoSection from '../components/business/BusinessInfoSection';
import BusinessTabBar from '../components/business/BusinessTabBar';
import OverviewTab from '../components/business/OverviewTab';
import ServicesTab from '../components/business/ServicesTab';
import WorkingHoursTab from '../components/business/WorkingHoursTab';
import LocationTab from '../components/business/LocationTab';
import ReviewsTab from '../components/business/ReviewsTab';
import SimilarBusinesses from '../components/business/SimilarBusinesses';
import { EnquiryModal } from '../components/business/EnquiryModal';

type BusinessDetailRouteProp = RouteProp<RootStackParamList, 'BusinessDetails'>;
type BusinessDetailNavigationProp = NativeStackNavigationProp<RootStackParamList, 'BusinessDetails'>;

const BusinessDetailScreen = () => {
  const route = useRoute<BusinessDetailRouteProp>();
  const navigation = useNavigation<BusinessDetailNavigationProp>();
  const { businessSlug } = route.params;

  const [activeTab, setActiveTab] = useState<'overview' | 'services' | 'hours' | 'location' | 'reviews'>('overview');
  const [enquiryModalVisible, setEnquiryModalVisible] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const reviewsSectionRef = useRef<View>(null);

  // Fetch business data
  const {
    data: business,
    isLoading,
    isError,
    error,
  } = useQuery<Business, Error>({
    queryKey: ['businessDetails', businessSlug],
    queryFn: () => businessService.getBusinessBySlug(businessSlug),
  });

  // Track view when business data is loaded
  useEffect(() => {
    if (business?.id) {
      businessService.trackBusinessView(business.id);
    }
  }, [business?.id]);

  const handleShare = async () => {
    if (!business) return;
    
    try {
      await Share.share({
        message: `Check out ${business.name} on Mawjood!\n\n${business.description}\n\nAddress: ${business.address}`,
        title: business.name,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleWriteReview = () => {
    setActiveTab('reviews');
    // Scroll to reviews section after a short delay
    setTimeout(() => {
      reviewsSectionRef.current?.measureLayout(
        scrollViewRef.current as any,
        (x, y) => {
          scrollViewRef.current?.scrollTo({ y: y - 20, animated: true });
        },
        () => {}
      );
    }, 300);
  };

  const handleSendEnquiry = () => {
    setEnquiryModalVisible(true);
  };

  // Loading state
  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background" edges={['top']}>
        <StatusBar barStyle="light-content" backgroundColor="#1c4233" />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#1c4233" />
          <Text className="text-text-secondary mt-4">Loading business...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (isError || !business) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center px-4" edges={['top']}>
        <StatusBar barStyle="light-content" backgroundColor="#1c4233" />
        <Icon name="alert-circle" size={64} color="#ef4444" />
        <Text className="text-xl font-bold text-text mt-4 text-center">
          Business Not Found
        </Text>
        <Text className="text-sm text-text-secondary mt-2 text-center">
          The business you're looking for doesn't exist
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-primary-50">
      <StatusBar barStyle="light-content" backgroundColor="#1c4233" />
      
      <ScrollView ref={scrollViewRef} showsVerticalScrollIndicator={false}>
        {/* Image Gallery */}
        <BusinessImageGallery business={business} />

        {/* Business Info Section */}
        <BusinessInfoSection 
          business={business} 
          onShare={handleShare}
          onWriteReview={handleWriteReview}
          onSendEnquiry={handleSendEnquiry}
        />

        {/* Tab Bar */}
        <BusinessTabBar activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Tab Content */}
        <View className="px-4 py-4">
          {activeTab === 'overview' && <OverviewTab business={business} />}
          {activeTab === 'services' && <ServicesTab services={business.services || []} />}
          {activeTab === 'hours' && <WorkingHoursTab workingHours={business.workingHours} />}
          {activeTab === 'location' && <LocationTab business={business} />}
          {activeTab === 'reviews' && (
            <View ref={reviewsSectionRef}>
              <ReviewsTab 
                businessId={business.id}
                reviews={business.reviews || []}
                averageRating={business.averageRating}
                totalReviews={business.totalReviews}
              />
            </View>
          )}
        </View>

        {/* Similar Businesses */}
        {business.city?.id && (
          <View className="px-4 py-4">
            <SimilarBusinesses
              categoryId={business.category.id}
              categorySlug={business.category.slug}
              locationId={business.city.id}
              locationType="city"
              currentBusinessId={business.id}
            />
          </View>
        )}
      </ScrollView>

      {/* Enquiry Modal */}
      <EnquiryModal
        visible={enquiryModalVisible}
        onClose={() => setEnquiryModalVisible(false)}
        businessId={business.id}
        businessName={business.name}
      />
    </View>
  );
};

export default BusinessDetailScreen;
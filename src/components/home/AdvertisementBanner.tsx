import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, TouchableOpacity, Image, ActivityIndicator, Linking, Alert, Dimensions, ScrollView, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { advertisementService, Advertisement } from '../../services/advertisement.service';
import { useCityStore } from '../../store/cityStore';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface AdvertisementBannerProps {
  adType?: 'HOMEPAGE' | 'HERO_STRIP' | 'BUSINESS_LISTING';
}

const MAX_BANNERS = 3;
const AUTO_SLIDE_INTERVAL = 4000; // 4 seconds
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_HEIGHT = 80;

export const AdvertisementBanner = ({ adType = 'HOMEPAGE' }: AdvertisementBannerProps) => {
  const { selectedLocation, selectedCity } = useCityStore();
  const navigation = useNavigation<NavigationProp>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const autoSlideTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Fetch multiple ads (up to 3)
  const { data: ads, isLoading, isError, error } = useQuery<Advertisement[]>({
    queryKey: ['advertisements', adType, selectedLocation?.id, selectedCity?.id],
    queryFn: async () => {
      const locationId = selectedLocation?.id || selectedCity?.id;
      const locationType = selectedLocation?.type || 'city';
      const fetchedAds: Advertisement[] = [];
      const seenIds = new Set<string>();

      // Fetch up to MAX_BANNERS ads
      for (let i = 0; i < MAX_BANNERS; i++) {
        try {
          const ad = await advertisementService.getDisplayAdvertisement({
            locationId,
            locationType: locationType as 'city' | 'region' | 'country',
            adType,
          });

          if (ad && !seenIds.has(ad.id)) {
            fetchedAds.push(ad);
            seenIds.add(ad.id);
          } else if (!ad) {
            // If no ad is returned, break to avoid unnecessary calls
            break;
          }
        } catch (err) {
          // If we can't fetch more, break
          break;
        }
      }

      return fetchedAds;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!selectedCity || !!selectedLocation,
    retry: 1, // Retry once on failure
  });

  const scrollViewRef = useRef<ScrollView>(null);

  const scrollToIndex = useCallback((index: number) => {
    if (scrollViewRef.current && ads && ads.length > 0) {
      scrollViewRef.current.scrollTo({
        x: index * (SCREEN_WIDTH - 32),
        animated: true,
      });
    }
  }, [ads]);

  // Auto-slide carousel
  useEffect(() => {
    if (!isAutoPlaying || !ads || ads.length <= 1) {
      if (autoSlideTimerRef.current) {
        clearInterval(autoSlideTimerRef.current);
        autoSlideTimerRef.current = null;
      }
      return;
    }

    autoSlideTimerRef.current = setInterval(() => {
      setCurrentIndex((prev) => {
        const nextIndex = (prev + 1) % ads.length;
        // Scroll to the next index
        scrollToIndex(nextIndex);
        return nextIndex;
      });
    }, AUTO_SLIDE_INTERVAL);

    return () => {
      if (autoSlideTimerRef.current) {
        clearInterval(autoSlideTimerRef.current);
        autoSlideTimerRef.current = null;
      }
    };
  }, [isAutoPlaying, ads, scrollToIndex]);

  // Reset to first slide when ads change
  useEffect(() => {
    if (ads && ads.length > 0) {
      setCurrentIndex(0);
      scrollToIndex(0);
    }
  }, [ads]);

  if (isLoading) {
    return (
      <View className="h-20 mx-4 my-2 bg-gray-200 rounded-xl items-center justify-center">
        <ActivityIndicator size="small" color="#1c4233" />
      </View>
    );
  }

  // Silently fail - ads are optional, don't show error UI
  if (isError || !ads || ads.length === 0) {
    if (isError) {
      console.error('Failed to load advertisements:', error);
    }
    return null;
  }

  const handlePress = async (ad: Advertisement) => {
    if (ad?.targetUrl) {
      try {
        const canOpen = await Linking.canOpenURL(ad.targetUrl);
        if (canOpen) {
          await Linking.openURL(ad.targetUrl);
        } else {
          Alert.alert('Error', 'Cannot open this link');
        }
      } catch (error) {
        console.error('Error opening URL:', error);
        Alert.alert('Error', 'Failed to open link');
      }
    }
  };

  const handleBannerPress = (ad: Advertisement) => {
    setIsAutoPlaying(false);
    handlePress(ad);
    // Resume auto-play after 10 seconds
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    setIsAutoPlaying(false);
    // Resume auto-play after 10 seconds
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / (SCREEN_WIDTH - 32)); // Account for mx-4 padding
    if (index !== currentIndex && index >= 0 && index < (ads?.length || 0)) {
      setCurrentIndex(index);
    }
  };

  return (
    <View className="mx-4 my-2">
      <View className="rounded-xl overflow-hidden bg-white relative">
        {/* Carousel Container */}
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          onTouchStart={() => setIsAutoPlaying(false)}
          onTouchEnd={() => {
            // Resume auto-play after user interaction
            setTimeout(() => setIsAutoPlaying(true), 10000);
          }}
          style={{ height: BANNER_HEIGHT }}
        >
          {ads.map((ad, index) => (
            <TouchableOpacity
              key={ad.id}
              onPress={() => handleBannerPress(ad)}
              activeOpacity={0.9}
              style={{
                width: SCREEN_WIDTH - 32, // Account for mx-4 padding
                height: BANNER_HEIGHT,
              }}
            >
              <Image
                source={{ uri: ad?.imageUrl || ad?.image || '' }}
                className="w-full h-full"
                resizeMode="contain"
              />
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Pagination Dots */}
        {ads.length > 1 && (
          <View className="absolute bottom-2 left-0 right-0 flex-row justify-center items-center">
            {ads.map((_, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => {
                  goToSlide(index);
                  scrollToIndex(index);
                }}
                className={`h-1.5 rounded-full mx-1 ${
                  index === currentIndex ? 'bg-white w-6' : 'bg-white/50 w-1.5'
                }`}
              />
            ))}
          </View>
        )}
      </View>
    </View>
  );
};

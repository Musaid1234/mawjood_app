import React, { useEffect } from 'react';
import { View, ActivityIndicator, FlatList } from 'react-native';
import { Text } from '../components/common/Text';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import AuthPrompt from '../components/auth/AuthPrompt';
import { useAuthStore } from '../store/authStore';
import { RootStackParamList } from '../navigation/types';
import { Header } from '../components/common/Header';
import { favouriteService } from '../services/favourite.service';
import { BusinessListCard } from '../components/common/BusinessListCard';
import { Business } from '../services/business.service';

const FavouritesScreen = () => {
  const { isAuthenticated } = useAuthStore();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();

  const {
    data: favourites,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['favourites'],
    queryFn: () => favouriteService.list(),
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (isError && error instanceof Error) {
      Toast.show({
        type: 'error',
        text1: 'Unable to load favourites',
        text2: error.message,
      });
    }
  }, [isError, error]);

  const businesses: Business[] = React.useMemo(() => {
    if (!favourites) return [];
    return favourites.reduce<Business[]>((acc, fav) => {
      if (fav.business) {
        acc.push({
          ...fav.business,
          isFavourite: true,
        });
      }
      return acc;
    }, []);
  }, [favourites]);

  if (!isAuthenticated) {
    return (
      <View className="flex-1 bg-primary-50">
        <AuthPrompt
          title="Login Required"
          description="Sign in to see and manage your favourite businesses."
          onLogin={() => navigation.navigate('Auth')}
          onSignup={() => navigation.navigate('Auth')}
        />
      </View>
    );
  }

  const renderEmptyState = () => (
    <View className="mx-4 mt-6 py-16 items-center bg-white rounded-2xl">
      <Text className="text-4xl mb-2">❤️</Text>
      <Text className="text-base font-semibold text-gray-700">No favourites yet</Text>
      <Text className="text-sm text-gray-500 mt-2 text-center px-4">
        Start exploring and save businesses you love for quick access later.
      </Text>
    </View>
  );

  return (
    <View className="flex-1 bg-white">
      <View className="relative">
      <Header
        title="My Favourites"
        subtitle={`${businesses.length} saved businesses`}
        showLogo={false}
        sticky={false}
      />
      </View>


      {isLoading ? (
        <View className="py-16 items-center">
          <ActivityIndicator size="large" color="#1c4233" />
          <Text className="text-gray-600 mt-3">Loading favourites...</Text>
        </View>
      ) : (
        <FlatList
          data={businesses}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <BusinessListCard
              business={item}
              onPress={(biz) =>
                navigation.navigate('BusinessDetails', {
                  businessId: biz.id,
                  businessSlug: biz.slug,
                })
              }
              showCategory
              onFavouriteChange={() => queryClient.invalidateQueries({ queryKey: ['favourites'] })}
            />
          )}
          ListEmptyComponent={renderEmptyState}
          refreshing={isFetching}
          onRefresh={refetch}
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

export default FavouritesScreen;


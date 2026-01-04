import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Platform, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import appleAuth, {
  AppleRequestOperation,
  AppleRequestScope,
  AppleCredentialState,
} from '@invertase/react-native-apple-authentication';

// Google Client ID - Hardcoded since env is not working in RN
const GOOGLE_CLIENT_ID = '137603326792-esjvp93rvc4lmr089pqtfqtec2787igu.apps.googleusercontent.com';

interface SocialAuthButtonsProps {
  googleClientId?: string;
  onGoogleLogin: (token: string) => void;
  onAppleLogin: (token: string) => void;
  loading: boolean;
}

export default function SocialAuthButtons({
  googleClientId,
  onGoogleLogin,
  onAppleLogin,
  loading,
}: SocialAuthButtonsProps) {
  const [isAppleAvailable, setIsAppleAvailable] = useState(false);
  const [isGoogleConfigured, setIsGoogleConfigured] = useState(false);

  // Initialize Google Sign-In
  useEffect(() => {
    const clientId = googleClientId || GOOGLE_CLIENT_ID;
    console.log('Google Sign-In Config - Client ID:', clientId ? 'Found' : 'Not Found');
    if (clientId) {
      try {
        GoogleSignin.configure({
          webClientId: clientId, // From Google Cloud Console (Web Client ID)
          offlineAccess: false,
          forceCodeForRefreshToken: false,
        });
        setIsGoogleConfigured(true);
        console.log('Google Sign-In configured successfully');
      } catch (configError) {
        console.error('Error configuring Google Sign-In:', configError);
        setIsGoogleConfigured(false);
      }
    } else {
      console.warn('Google Sign-In: No client ID provided');
      setIsGoogleConfigured(false);
    }
  }, [googleClientId]);

  // Check if Apple Sign-In is available (iOS only, iOS 13+)
  useEffect(() => {
    if (Platform.OS === 'ios') {
      // Apple Sign-In is available on iOS 13+
      setIsAppleAvailable(true);
    } else {
      setIsAppleAvailable(false);
    }
  }, []);

  const handleGoogleLogin = async () => {
    try {
      // Check if Google Sign-In is configured
      const clientId = googleClientId || GOOGLE_CLIENT_ID;
      if (!clientId) {
        Alert.alert('Error', 'Google Sign-In is not configured.');
        console.error('Google Sign-In: No client ID found');
        return;
      }

      if (!isGoogleConfigured) {
        Alert.alert('Error', 'Google Sign-In is not properly configured yet. Please wait a moment and try again.');
        console.error('Google Sign-In: Not configured');
        return;
      }

      // Check if device has Google Play Services (Android only)
      if (Platform.OS === 'android') {
        try {
          await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
        } catch (playServicesError: any) {
          console.error('Google Play Services Error:', playServicesError);
          Alert.alert('Error', 'Google Play Services is required but not available on this device.');
          return;
        }
      }

      // Sign out first to ensure a clean state (optional but recommended)
      try {
        await GoogleSignin.signOut();
      } catch (signOutError) {
        // Ignore sign out errors - user might not be signed in
        console.log('Sign out (not signed in):', signOutError);
      }

      // Sign in
      const userInfo = await GoogleSignin.signIn();
      console.log('Google Sign-In User Info:', userInfo);
      
      // Get the ID token after sign-in
      const tokens = await GoogleSignin.getTokens();
      console.log('Google Sign-In Tokens:', tokens);
      
      if (tokens?.idToken) {
        onGoogleLogin(tokens.idToken);
      } else if (userInfo?.data?.idToken) {
        // Fallback: check if idToken is in userInfo
        onGoogleLogin(userInfo.data.idToken);
      } else {
        console.error('No ID token found in tokens or userInfo');
        Alert.alert('Error', 'Failed to get Google authentication token. Please try again.');
      }
    } catch (error: any) {
      console.error('Google Sign-In Full Error:', error);
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        // User cancelled the login flow
        console.log('Google Sign-In cancelled by user');
      } else if (error.code === statusCodes.IN_PROGRESS) {
        // Sign-in is in progress already
        console.log('Google Sign-In already in progress');
        Alert.alert('Info', 'Google Sign-In is already in progress. Please wait.');
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert('Error', 'Google Play Services not available or outdated. Please update Google Play Services.');
      } else {
        const errorMessage = error?.message || 'Failed to sign in with Google. Please try again.';
        console.error('Google Sign-In Error:', error);
        Alert.alert('Error', errorMessage);
      }
    }
  };


  const handleAppleLogin = async () => {
    try {
      if (!isAppleAvailable) {
        Alert.alert('Error', 'Apple Sign-In is not available on this device');
        return;
      }

      // Request Apple authentication
      const appleAuthRequestResponse = await appleAuth.performRequest({
        requestedOperation: AppleRequestOperation.LOGIN,
        requestedScopes: [AppleRequestScope.EMAIL, AppleRequestScope.FULL_NAME],
      });

      // Check credential state
      const credentialState = await appleAuth.getCredentialStateForUser(appleAuthRequestResponse.user);

      if (credentialState === AppleCredentialState.AUTHORIZED && appleAuthRequestResponse.identityToken) {
        onAppleLogin(appleAuthRequestResponse.identityToken);
      } else {
        Alert.alert('Error', 'Apple authentication failed');
      }
    } catch (error: any) {
      if (error.code === appleAuth.Error.CANCELED) {
        console.log('Apple Sign-In cancelled');
      } else {
        console.error('Apple Login Error:', error);
        Alert.alert('Error', 'Failed to sign in with Apple. Please try again.');
      }
    }
  };

  return (
    <View className="space-y-3">
      <View className="flex-row items-center">
        <View className="flex-1 h-px bg-gray-300" />
        <Text className="px-4 text-xs uppercase text-gray-500">Or continue with</Text>
        <View className="flex-1 h-px bg-gray-300" />
      </View>

      <View className="space-y-2">
        {/* Google Sign-In Button - Always show if client ID exists */}
        {(googleClientId || GOOGLE_CLIENT_ID) ? (
          <TouchableOpacity
            onPress={handleGoogleLogin}
            disabled={loading || !isGoogleConfigured}
            className={`flex-row items-center justify-center gap-2 border border-gray-300 rounded-lg py-3 bg-white ${loading || !isGoogleConfigured ? 'opacity-50' : ''}`}
          >
            <Icon name="google" size={20} color="#4285F4" />
            <Text className="text-sm font-semibold text-gray-700">Continue with Google</Text>
          </TouchableOpacity>
        ) : (
          <View className="flex-row items-center justify-center gap-2 border border-gray-200 rounded-lg py-3 bg-gray-50 opacity-50">
            <Icon name="google" size={20} color="#9CA3AF" />
            <Text className="text-sm font-semibold text-gray-400">Google Sign-In (Not Configured)</Text>
          </View>
        )}

        {/* Apple Sign-In Button - iOS only */}


        {Platform.OS === 'ios' && isAppleAvailable && (
          <TouchableOpacity
            onPress={handleAppleLogin}
            disabled={loading}
            className={`flex-row items-center justify-center gap-2 border border-gray-300 rounded-lg py-3 bg-white ${loading ? 'opacity-50' : ''}`}
          >
            <Icon name="apple" size={20} color="#000000" />
            <Text className="text-sm font-semibold text-gray-900">Continue with Apple</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}


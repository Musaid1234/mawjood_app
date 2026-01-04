import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { authService } from '../services/auth.service';
import { useAuthStore } from '../store/authStore';
import PhoneAuthForm from '../components/auth/PhoneAuthForm';
import EmailAuthForm from '../components/auth/EmailAuthForm';
import OTPVerificationForm from '../components/auth/OTPVerificationForm';
import SocialAuthButtons from '../components/auth/SocialAuthButtons';

type AuthScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

type AuthMethod = 'phone' | 'email';

export default function AuthScreen() {
  const navigation = useNavigation<AuthScreenNavigationProp>();
  const { login } = useAuthStore();

  // Auth method selection
  const [authMethod, setAuthMethod] = useState<AuthMethod>('phone');

  // Phone state (fixed +966)
  const [phone, setPhone] = useState('');
  const formattedPhone = phone.trim() ? `+966${phone.replace(/^0+/, '')}` : '';

  // Email state
  const [email, setEmail] = useState('');

  // Name fields (for new users)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [showNameFields, setShowNameFields] = useState(false);

  // OTP state
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [hasSentOTPWithName, setHasSentOTPWithName] = useState(false);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Reset state when component unmounts or navigation changes
  useEffect(() => {
    return () => {
      setAuthMethod('phone');
      setPhone('');
      setEmail('');
      setFirstName('');
      setLastName('');
      setOtp('');
      setOtpSent(false);
      setIsNewUser(false);
      setShowNameFields(false);
      setHasSentOTPWithName(false);
      setError('');
    };
  }, []);

  const handleGoogleLogin = useCallback(
    async (token: string) => {
      try {
        setLoading(true);
        setError('');

        const response = await authService.socialLogin({ provider: 'google', token });

        await login(response.data.user, response.data.token, response.data.refreshToken);

        Toast.show({
          type: 'success',
          text1: 'Login Successful',
          text2: `Welcome, ${response.data.user.firstName}!`,
        });

        navigation.replace('MainTabs', { screen: 'Home' });
      } catch (err: any) {
        const errorMessage = err?.message || 'Unable to authenticate with Google. Please try again.';
        setError(errorMessage);
        Toast.show({
          type: 'error',
          text1: 'Authentication Failed',
          text2: errorMessage,
        });
        setLoading(false);
      }
    },
    [login, navigation]
  );


  const handleAppleLogin = useCallback(async (token: string) => {
    try {
      setLoading(true);
      setError('');

      const response = await authService.socialLogin({ provider: 'apple', token });
      await login(response.data.user, response.data.token, response.data.refreshToken);

      Toast.show({
        type: 'success',
        text1: 'Login Successful',
        text2: `Welcome, ${response.data.user.firstName}!`,
      });

      navigation.replace('MainTabs', { screen: 'Home' });
    } catch (err: any) {
      const errorMessage = err?.message || 'Unable to authenticate with Apple. Please try again.';
      setError(errorMessage);
      Toast.show({
        type: 'error',
        text1: 'Authentication Failed',
        text2: errorMessage,
      });
      setLoading(false);
    }
  }, [login, navigation]);

  const handleSendOTP = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      if (authMethod === 'phone') {
        if (!phone.trim()) {
          setError('Phone number is required');
          setLoading(false);
          return;
        }

        // If name fields are shown, we need names
        if (showNameFields && (!firstName.trim() || !lastName.trim())) {
          setError('First name and last name are required');
          setLoading(false);
          return;
        }

        // For new users, check if they exist first (without sending OTP)
        // We'll send OTP only after names are provided
        if (!showNameFields) {
          // First check - try to send OTP to see if user exists (without name)
          const response = await authService.sendPhoneOTP({
            phone: formattedPhone,
          });

          setIsNewUser(response.data.isNewUser);

          if (response.data.isNewUser) {
            // New user - show name fields, OTP was NOT sent (backend requires name)
            setShowNameFields(true);
            setError('Please enter your name to complete registration.');
            setLoading(false);
            return;
          } else {
            // Existing user - OTP sent, proceed to verification
            setOtpSent(true);
            setError('');
            setLoading(false);
            return;
          }
        } else {
          // Name fields are shown - send OTP with name (this is the only time OTP is sent for new users)
          const response = await authService.sendPhoneOTP({
            phone: formattedPhone,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
          });

          // OTP sent successfully with name
          setOtpSent(true);
          setHasSentOTPWithName(true);
          setError('');
        }
      } else if (authMethod === 'email') {
        if (!email.trim()) {
          setError('Email is required');
          setLoading(false);
          return;
        }

        // If name fields are shown, we need names
        if (showNameFields && (!firstName.trim() || !lastName.trim())) {
          setError('First name and last name are required');
          setLoading(false);
          return;
        }

        // For new users, check if they exist first (without sending OTP)
        // We'll send OTP only after names are provided
        if (!showNameFields) {
          // First check - try to send OTP to see if user exists (without name)
          const response = await authService.sendEmailOTP({
            email: email.trim(),
          });

          setIsNewUser(response.data.isNewUser);

          if (response.data.isNewUser) {
            // New user - show name fields, OTP was NOT sent (backend requires name)
            setShowNameFields(true);
            setError('Please enter your name to complete registration.');
            setLoading(false);
            return;
          } else {
            // Existing user - OTP sent, proceed to verification
            setOtpSent(true);
            setError('');
            setLoading(false);
            return;
          }
        } else {
          // Name fields are shown - send OTP with name (this is the only time OTP is sent for new users)
          const response = await authService.sendEmailOTP({
            email: email.trim(),
            firstName: firstName.trim(),
            lastName: lastName.trim(),
          });

          // OTP sent successfully with name
          setOtpSent(true);
          setHasSentOTPWithName(true);
          setError('');
        }
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to send OTP. Please try again.';
      setError(errorMessage);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }, [authMethod, phone, email, formattedPhone, firstName, lastName, showNameFields]);

  const handleVerifyOTP = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      if (authMethod === 'phone') {
        if (!otp.trim()) {
          setError('OTP is required');
          setLoading(false);
          return;
        }

        // For new users, names are already collected and sent with OTP in handleSendOTP
        // No need to validate or send names again here

        const response = await authService.verifyPhoneOTP({
          phone: formattedPhone,
          otp: otp.trim(),
        });

        await login(response.data.user, response.data.token, response.data.refreshToken);

        Toast.show({
          type: 'success',
          text1: 'Login Successful',
          text2: `Welcome${isNewUser ? '' : ' back'}, ${response.data.user.firstName}!`,
        });

        navigation.replace('MainTabs', { screen: 'Home' });
      } else if (authMethod === 'email') {
        if (!otp.trim()) {
          setError('OTP is required');
          setLoading(false);
          return;
        }

        // For new users, names are already collected and sent with OTP in handleSendOTP
        // No need to validate or send names again here

        const response = await authService.verifyEmailOTP({
          email: email.trim(),
          otp: otp.trim(),
        });

        await login(response.data.user, response.data.token, response.data.refreshToken);

        Toast.show({
          type: 'success',
          text1: 'Login Successful',
          text2: `Welcome${isNewUser ? '' : ' back'}, ${response.data.user.firstName}!`,
        });

        navigation.replace('MainTabs', { screen: 'Home' });
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Invalid OTP. Please try again.';
      setError(errorMessage);
      Toast.show({
        type: 'error',
        text1: 'Verification Failed',
        text2: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }, [authMethod, phone, email, formattedPhone, otp, login, navigation, isNewUser]);

  const handleBackFromOTP = useCallback(() => {
    setOtpSent(false);
    setOtp('');
    setError('');
  }, []);

  // Google Client ID - Hardcoded since env is not working in RN
  const googleClientId = '137603326792-esjvp93rvc4lmr089pqtfqtec2787igu.apps.googleusercontent.com';

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View className="flex-1 px-6 py-8">
            {/* Header */}
            <View className="mb-8">
              <Text className="text-3xl font-bold text-gray-900 mb-2">Login / Sign Up</Text>
              <Text className="text-gray-600 text-base">
                Enter your phone number or email to get started
              </Text>
            </View>

            {/* Phone Input - shown by default */}
            {authMethod === 'phone' && !otpSent && (
              <>
                <PhoneAuthForm
                  phone={phone}
                  setPhone={setPhone}
                  firstName={firstName}
                  setFirstName={setFirstName}
                  lastName={lastName}
                  setLastName={setLastName}
                  showNameFields={showNameFields}
                  loading={loading}
                  onSendOTP={handleSendOTP}
                />
                {/* Login with email link */}
                <View className="py-4">
                  <TouchableOpacity
                    onPress={() => {
                      setAuthMethod('email');
                      setError('');
                    }}
                  >
                    <Text className="text-xs text-primary text-center underline">
                      Login with email
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {/* Email Input */}
            {authMethod === 'email' && !otpSent && (
              <>
                <EmailAuthForm
                  email={email}
                  setEmail={setEmail}
                  firstName={firstName}
                  setFirstName={setFirstName}
                  lastName={lastName}
                  setLastName={setLastName}
                  showNameFields={showNameFields}
                  loading={loading}
                  onSendOTP={handleSendOTP}
                />
                {/* Login with phone link */}
                <View className="py-4">
                  <TouchableOpacity
                    onPress={() => {
                      setAuthMethod('phone');
                      setError('');
                    }}
                  >
                    <Text className="text-xs text-primary text-center underline">
                      Login with phone
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {/* OTP Verification */}
            {otpSent && (
              <OTPVerificationForm
                otp={otp}
                setOtp={setOtp}
                firstName={firstName}
                setFirstName={setFirstName}
                lastName={lastName}
                setLastName={setLastName}
                isNewUser={isNewUser}
                showNameFields={false}
                authMethod={authMethod}
                loading={loading}
                onVerify={handleVerifyOTP}
                onBack={handleBackFromOTP}
              />
            )}

            {/* Social Sign-In */}
            {!otpSent && (
              <SocialAuthButtons
                googleClientId={googleClientId}
                onGoogleLogin={handleGoogleLogin}
                onAppleLogin={handleAppleLogin}
                loading={loading}
              />
            )}

            {/* Error Message */}
            {error && (
              <View className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <Text className="text-sm text-red-600">{error}</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}


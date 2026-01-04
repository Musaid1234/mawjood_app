import React, { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import Toast from 'react-native-toast-message';
import { TranslationWrapper } from './src/components/TranslationWrapper';
import { QueryProvider } from './src/providers/QueryProvider';
import AuthProvider from './src/providers/AuthProvider';
import AppNavigator from './src/navigation/AppNavigator';
import SplashScreen from './src/screens/SplashScreen';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  const handleSplashFinish = () => {
    setShowSplash(false);
  };

  if (showSplash) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  return (
    <SafeAreaProvider>
      <TranslationWrapper>
        <AuthProvider>
          <QueryProvider>
            <PaperProvider>
              <GestureHandlerRootView style={{ flex: 1 }}>
                <StatusBar barStyle="light-content" backgroundColor="#1c4233" />
                <AppNavigator />
                <Toast />
              </GestureHandlerRootView>
            </PaperProvider>
          </QueryProvider>
        </AuthProvider>
      </TranslationWrapper>
    </SafeAreaProvider>
  );
}
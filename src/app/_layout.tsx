import { useEffect } from 'react';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
// NavBar removed - using tab navigation instead
import { AuthProvider } from '@/utils/AuthContext';
import { ProfileProvider } from '@/utils/ProfileContext';

void SplashScreen.preventAutoHideAsync();

function StackLayout() {
  const insets = useSafeAreaInsets();
  const [fontsLoaded, fontError] = useFonts({
    Lato: require('~/assets/fonts/Lato/Lato-Regular.ttf'),
    LatoBold: require('~/assets/fonts/Lato/Lato-Bold.ttf'),
    LatoBlack: require('~/assets/fonts/Lato/Lato-Black.ttf'),
    LatoLight: require('~/assets/fonts/Lato/Lato-Light.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <AuthProvider>
      <ProfileProvider>
        <Stack screenOptions={{ headerShown: false }} />
        <Toast topOffset={Math.max(insets.top + 8, 40)} />
      </ProfileProvider>
    </AuthProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StackLayout />
    </SafeAreaProvider>
  );
}

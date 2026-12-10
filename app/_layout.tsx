import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ReducedMotionConfig, ReduceMotion, useReducedMotion } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ContentErrors } from '@/components/ContentErrors';
import { HelpProvider } from '@/components/Help';
import { CheckInProvider } from '@/features/check-in/CheckInContext';
import { AppStoreProvider, useStore } from '@/lib/store';
import { ThemeProvider, useTheme } from '@/theme';
import { fontAssets } from '@/theme/fonts';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/*
        Reduce Motion is handled inside each component: movement (rises, drifts,
        springs, scaling) is swapped for plain fades, and the breathing pacer
        fades instead of moving. Reanimated would otherwise skip every animation,
        fades included, so the pacer would freeze.
      */}
      <ReducedMotionConfig mode={ReduceMotion.Never} />
      <SafeAreaProvider>
        <AppStoreProvider>
          <ThemeProvider>
            <HelpProvider>
              <CheckInProvider>
                <Shell />
              </CheckInProvider>
            </HelpProvider>
          </ThemeProvider>
        </AppStoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function Shell() {
  const t = useTheme();
  const { ready } = useStore();
  const reduced = useReducedMotion();
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const loaded = ready && (fontsLoaded || !!fontError);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(t.colors.bg).catch(() => {});
  }, [t.colors.bg]);

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);

  if (!loaded) return null;

  return (
    <>
      <StatusBar style={t.scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: t.colors.bg },
          animation: reduced ? 'fade' : 'fade_from_bottom',
          animationDuration: t.motion.duration.enter,
        }}
      >
        <Stack.Screen name="onboarding" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="exercise/[id]" options={{ gestureEnabled: false }} />
      </Stack>
      <ContentErrors />
    </>
  );
}

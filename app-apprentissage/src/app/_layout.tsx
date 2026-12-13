/**
 * Racine de l'app : polices, thème de navigation, langue, abonnements,
 * notifications. Garde l'écran de démarrage tant que l'état n'est pas relu.
 */
import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import i18n, { resolveLanguage } from '@/i18n';
import { rescheduleNotifications } from '@/services/notifications';
import { initPurchases } from '@/services/purchases';
import { syncProgress } from '@/services/supabase';
import { useHydrated, useStore } from '@/store';
import { useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const hydrated = useHydrated();
  const theme = useTheme();
  const language = useStore((s) => s.settings.language);
  const ready = fontsLoaded && hydrated;

  useEffect(() => {
    i18n.changeLanguage(resolveLanguage(language));
  }, [language]);

  useEffect(() => {
    if (!ready) return;
    SplashScreen.hideAsync().catch(() => {});
    initPurchases();
    rescheduleNotifications();
    // À chaque retour dans l'app : notifications à jour, et synchro si compte.
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        rescheduleNotifications();
        if (useStore.getState().account.userId) syncProgress().catch(() => {});
      }
    });
    return () => sub.remove();
  }, [ready]);

  if (!ready) return null;

  const navTheme = theme.dark ? DarkTheme : DefaultTheme;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: theme.colors.bg }}>
      <ThemeProvider value={{ ...navTheme, colors: { ...navTheme.colors, background: theme.colors.bg, card: theme.colors.bg, primary: theme.colors.brand, text: theme.colors.text, border: theme.colors.border } }}>
        <StatusBar style={theme.dark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.bg } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="onboarding" options={{ gestureEnabled: false, animation: 'fade' }} />
          <Stack.Screen name="path/[id]" />
          <Stack.Screen name="lesson/[id]" options={{ presentation: 'fullScreenModal', gestureEnabled: false, animation: 'slide_from_bottom' }} />
          <Stack.Screen name="review-session" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="paywall" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="settings" />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

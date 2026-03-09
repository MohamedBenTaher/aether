import "@/src/global.css";
import {
  Geist_400Regular,
  Geist_500Medium,
  Geist_600SemiBold,
  Geist_700Bold,
} from "@expo-google-fonts/geist";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as Notifications from "expo-notifications";
import { useFonts } from "expo-font";
import { router, Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef } from "react";
import "react-native-reanimated";

import { AuthProvider } from "@/src/auth/auth-context";
import { ColorModeProvider, useColorMode } from "@/src/theme/color-mode-context";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const queryClient = new QueryClient();

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from "expo-router";

export const unstable_settings = {
  initialRouteName: "index",
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    ...FontAwesome.font,
    ...Ionicons.font,
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    Geist_700Bold,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync().catch(() => {
        // Ignore when native splash is not registered (e.g. Expo Go in some contexts)
      });
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  return (
    <QueryClientProvider client={queryClient}>
      <ColorModeProvider>
        <RootLayoutNavContent />
      </ColorModeProvider>
    </QueryClientProvider>
  );
}

function RootLayoutNavContent() {
  const { colorMode } = useColorMode();
  const responseListenerRef = useRef<Notifications.EventSubscription | null>(
    null,
  );

  const navTheme = colorMode === "dark" ? DarkTheme : DefaultTheme;

  useEffect(() => {
    responseListenerRef.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data as
          | { goalId?: string }
          | undefined;
        if (data?.goalId) {
          router.push(`/goal/${data.goalId}`);
        }
      });
    return () => {
      if (responseListenerRef.current?.remove) {
        responseListenerRef.current.remove();
      }
    };
  }, []);

  return (
    <ThemeProvider value={navTheme}>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="goal/[id]" options={{ headerShown: true }} />
          <Stack.Screen
            name="pricing"
            options={{ headerShown: true, title: "Plans & pricing" }}
          />
          <Stack.Screen
            name="focus"
            options={{ headerShown: true, title: "Focus" }}
          />
          <Stack.Screen
            name="calendar"
            options={{ headerShown: true, title: "Calendar" }}
          />
          <Stack.Screen
            name="new-goal"
            options={{ presentation: "modal", title: "New goal" }}
          />
          <Stack.Screen
            name="notifications"
            options={{ title: "Notifications" }}
          />
          <Stack.Screen
            name="skills-mind"
            options={{ title: "Skills Mind" }}
          />
          <Stack.Screen name="modal" options={{ presentation: "modal" }} />
        </Stack>
      </AuthProvider>
    </ThemeProvider>
  );
}

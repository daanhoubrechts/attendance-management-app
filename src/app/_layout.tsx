import AuthProvider from "@functional/auth/AuthProvider";
import { ThemeProvider } from "@react-navigation/native";
import { DefaultScreenOptions, Fonts, Theme } from "@style/theme";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

SplashScreen.preventAutoHideAsync();

const client = new QueryClient();

export default function RootLayout() {
  const [loaded] = useFonts({
    [Fonts.regular]: require("@assets/fonts/FiraSans-Regular.ttf"),
    [Fonts.semiBold]: require("@assets/fonts/FiraSans-SemiBold.ttf"),
    [Fonts.bold]: require("@assets/fonts/FiraSans-Bold.ttf"),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ThemeProvider value={Theme}>
      <QueryClientProvider client={client}>
        <AuthProvider>
          <Stack screenOptions={{ ...DefaultScreenOptions, headerShown: false }}>
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(app)" />
          </Stack>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
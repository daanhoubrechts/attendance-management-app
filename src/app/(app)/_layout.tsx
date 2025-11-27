import useAuth from "@functional/auth/useAuth";
import { Redirect, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

const AppLayout = () => {
  const { isLoggedIn } = useAuth();

  if (!isLoggedIn) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="light" />
    </>
  );
};

export default AppLayout;
import useAuth from "@functional/auth/useAuth";
import { Redirect } from "expo-router";

export default function Index() {
  const { isLoggedIn, isInitialized } = useAuth();

  if (!isInitialized) {
    return null;
  }

  if (isLoggedIn) {
    return <Redirect href="/(app)/(tabs)/home" />;
  }

  return <Redirect href="/(auth)/login" />;
}

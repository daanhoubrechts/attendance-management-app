import useAuth from "@functional/auth/useAuth";
import { Redirect } from "expo-router";

export default function Index() {
  const { isLoggedIn, isInitialized } = useAuth();

  if (!isInitialized) {
    return null;
  }

  if (isLoggedIn) {
    return <Redirect href="/src/app/(app)/(tabs)/home" />;
  }

  return <Redirect href="/src/app/(auth)/login" />;
}

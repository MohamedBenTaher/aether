import { Redirect } from "expo-router";

import { useAuth } from "@/src/auth/auth-context";

export default function IndexRedirect() {
  const { isAuthenticated, isLoading } = useAuth();
  // verifyInstallation();

  if (isLoading) {
    return null;
  }

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(auth)/welcome" />;
}

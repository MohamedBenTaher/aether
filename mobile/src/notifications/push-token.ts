/**
 * Request permission and get Expo push token for daily reminder.
 * Use when user enables daily reminder in settings.
 */
import * as Notifications from "expo-notifications";

export async function getPushTokenAfterPermission(): Promise<string | null> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  let status = existing;
  if (existing !== "granted") {
    const { status: requested } = await Notifications.requestPermissionsAsync();
    status = requested;
  }
  if (status !== "granted") {
    return null;
  }
  const tokenData = await Notifications.getExpoPushTokenAsync({
    projectId: process.env.EXPO_PUBLIC_PROJECT_ID ?? undefined,
  });
  return tokenData?.data ?? null;
}

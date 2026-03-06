/**
 * Notification preferences API (GET/PATCH /me/notification-preferences).
 * Not in the generated OpenAPI client yet; uses the same apiClient for auth.
 */
import { apiClient } from "./axios-instance";

export type NotificationPrefs = {
  daily_reminder_enabled: boolean;
  daily_reminder_time: string; // "09:00"
};

export type UpdateNotificationPrefsBody = {
  daily_reminder_enabled?: boolean;
  daily_reminder_time?: string;
  push_token?: string;
};

export async function getNotificationPrefs(): Promise<NotificationPrefs> {
  const { data } = await apiClient.get<NotificationPrefs>("/me/notification-preferences");
  return data;
}

export async function updateNotificationPrefs(
  body: UpdateNotificationPrefsBody
): Promise<NotificationPrefs> {
  const { data } = await apiClient.patch<NotificationPrefs>("/me/notification-preferences", body);
  return data;
}

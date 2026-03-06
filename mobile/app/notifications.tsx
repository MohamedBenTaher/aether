import { ScreenBackground } from "@/components/ui/screen-background";
import { router, Stack } from "expo-router";
import { useState, useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icons } from "@/components/icons";
import {
  getNotificationPrefs,
  updateNotificationPrefs,
  type NotificationPrefs,
} from "@/src/api/notifications";
import { getPushTokenAfterPermission } from "@/src/notifications/push-token";
import { useQueryClient } from "@tanstack/react-query";
import { colors, font, type, radius, safeArea, spacing } from "@/src/theme/tokens";

const NOTIFICATION_PREFS_QUERY_KEY = ["me", "notification-preferences"];

function parseTime(timeStr: string): { hour: number; minute: number } {
  const [h, m] = timeStr.split(":").map(Number);
  return { hour: isNaN(h) ? 9 : h, minute: isNaN(m) ? 0 : m };
}

function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 15, 30, 45];

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [prefs, setPrefs] = useState<NotificationPrefs | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getNotificationPrefs()
      .then((data) => {
        if (!cancelled) setPrefs(data);
      })
      .catch(() => {
        if (!cancelled) setPrefs({ daily_reminder_enabled: false, daily_reminder_time: "09:00" });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggle = async (value: boolean) => {
    if (!prefs) return;
    const previousPrefs = prefs;
    setPrefs((p) => (p ? { ...p, daily_reminder_enabled: value } : p));
    setSaving(true);
    try {
      if (value) {
        let token: string | null = null;
        try {
          token = await getPushTokenAfterPermission();
        } catch {
          // Permission denied or getExpoPushTokenAsync failed; still save enabled and show message
        }
        const updated = await updateNotificationPrefs({
          daily_reminder_enabled: true,
          ...(token ? { push_token: token } : {}),
        });
        setPrefs(updated);
        queryClient.setQueryData(NOTIFICATION_PREFS_QUERY_KEY, updated);
        if (!token) {
          Alert.alert(
            "Reminder on",
            "Daily reminder is enabled. To receive it, allow notifications in your device settings (Settings → Notifications → this app), then return here and turn the switch off and on again to register."
          );
        }
      } else {
        const updated = await updateNotificationPrefs({
          daily_reminder_enabled: false,
        });
        setPrefs(updated);
        queryClient.setQueryData(NOTIFICATION_PREFS_QUERY_KEY, updated);
      }
    } catch (e) {
      setPrefs(previousPrefs);
      queryClient.setQueryData(NOTIFICATION_PREFS_QUERY_KEY, previousPrefs);
      Alert.alert("Error", e instanceof Error ? e.message : "Could not update setting.");
    } finally {
      setSaving(false);
    }
  };

  const handleTimeChange = async (hour: number, minute: number) => {
    if (!prefs) return;
    const timeStr = formatTime(hour, minute);
    setShowTimePicker(false);
    setSaving(true);
    try {
      const updated = await updateNotificationPrefs({ daily_reminder_time: timeStr });
      setPrefs(updated);
      queryClient.setQueryData(NOTIFICATION_PREFS_QUERY_KEY, updated);
    } catch (e) {
      Alert.alert("Error", e instanceof Error ? e.message : "Could not update time.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !prefs) {
    return (
      <>
        <Stack.Screen options={{ title: "Notifications", headerBackTitle: "Profile" }} />
        <ScreenBackground>
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <ActivityIndicator size="large" color={colors.orange[500]} />
          </View>
        </ScreenBackground>
      </>
    );
  }

  const { hour, minute } = parseTime(prefs.daily_reminder_time);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenBackground>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => ({
            position: "absolute",
            top: insets.top + 8,
            left: spacing.page,
            zIndex: 10,
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: "rgba(255,255,255,0.6)",
            borderWidth: 1,
            borderColor: colors.stone[200],
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <Icons.back size={20} color={colors.stone[900]} />
        </Pressable>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            padding: spacing.page,
            paddingTop: insets.top + 56,
            paddingBottom: safeArea.bottom + 24,
          }}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
        >
          <Text style={[type.h1, { color: colors.stone[900], marginBottom: 8 }]}>Notifications</Text>
          <Text style={[type.bodySmall, { color: colors.stone[500], marginBottom: 24 }]}>
            One gentle nudge per day about your goals.
          </Text>

          <View
            style={{
              backgroundColor: "rgba(255,255,255,0.8)",
              borderRadius: radius.cardLg,
              borderWidth: 1,
              borderColor: colors.stone[100],
              overflow: "hidden",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingVertical: 16,
                paddingHorizontal: 16,
              }}
            >
              <Pressable
                onPress={() => !saving && handleToggle(!prefs.daily_reminder_enabled)}
                style={({ pressed }) => ({
                  flex: 1,
                  opacity: saving ? 0.7 : pressed ? 0.8 : 1,
                })}
              >
                <Text style={[type.body, { color: colors.stone[800] }]}>Daily reminder</Text>
              </Pressable>
              <Switch
                value={prefs.daily_reminder_enabled}
                onValueChange={handleToggle}
                disabled={saving}
                trackColor={{ false: colors.stone[200], true: colors.orange[400] }}
                thumbColor={colors.paper.white}
              />
            </View>

            {prefs.daily_reminder_enabled && (
              <Pressable
                onPress={() => setShowTimePicker(true)}
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 14,
                  paddingHorizontal: 16,
                  borderTopWidth: 1,
                  borderTopColor: colors.stone[100],
                  backgroundColor: pressed ? colors.stone[50] : "transparent",
                })}
              >
                <Text style={[type.caption, { color: colors.stone[600] }]}>Time</Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Text style={[type.body, { fontFamily: font.semiBold, color: colors.stone[900] }]}>
                    {prefs.daily_reminder_time}
                  </Text>
                  <Icons.chevronForward size={16} color={colors.stone[400]} />
                </View>
              </Pressable>
            )}
          </View>

          {showTimePicker && (
            <View
              style={{
                marginTop: 24,
                backgroundColor: "rgba(255,255,255,0.95)",
                borderRadius: radius.cardLg,
                borderWidth: 1,
                borderColor: colors.stone[200],
                padding: 20,
              }}
            >
              <Text style={[type.labelSmall, { color: colors.stone[500], marginBottom: 12 }]}>
                Pick a time (server time)
              </Text>
              <View style={{ flexDirection: "row", gap: 16 }}>
                <ScrollView
                  style={{ maxHeight: 120 }}
                  showsVerticalScrollIndicator
                  contentContainerStyle={{ gap: 4 }}
                >
                  {HOURS.map((h) => (
                    <Pressable
                      key={h}
                      onPress={() => handleTimeChange(h, minute)}
                      style={({ pressed }) => ({
                        paddingVertical: 8,
                        paddingHorizontal: 12,
                        borderRadius: 8,
                        backgroundColor: hour === h ? colors.orange[100] : pressed ? colors.stone[100] : "transparent",
                      })}
                    >
                      <Text
                        style={[
                          type.caption,
                          {
                            fontFamily: hour === h ? font.semiBold : font.regular,
                            color: hour === h ? colors.orange[800] : colors.stone[700],
                          },
                        ]}
                      >
                        {String(h).padStart(2, "0")}:00
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
                <ScrollView
                  style={{ maxHeight: 120 }}
                  showsVerticalScrollIndicator
                  contentContainerStyle={{ gap: 4 }}
                >
                  {MINUTES.map((m) => (
                    <Pressable
                      key={m}
                      onPress={() => handleTimeChange(hour, m)}
                      style={({ pressed }) => ({
                        paddingVertical: 8,
                        paddingHorizontal: 12,
                        borderRadius: 8,
                        backgroundColor:
                          minute === m ? colors.orange[100] : pressed ? colors.stone[100] : "transparent",
                      })}
                    >
                      <Text
                        style={[
                          type.caption,
                          {
                            fontFamily: minute === m ? font.semiBold : font.regular,
                            color: minute === m ? colors.orange[800] : colors.stone[700],
                          },
                        ]}
                      >
                        :{String(m).padStart(2, "0")}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
              <Pressable
                onPress={() => setShowTimePicker(false)}
                style={{ marginTop: 12, alignItems: "center" }}
              >
                <Text style={[type.label, { color: colors.stone[500] }]}>Done</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </ScreenBackground>
    </>
  );
}

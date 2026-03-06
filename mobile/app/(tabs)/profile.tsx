import { ScreenBackground } from "@/components/ui/screen-background";
import { type Href, router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { Pressable } from "react-native";
import Animated, { Easing, FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icons } from "@/components/icons";
import { useAuth } from "@/src/auth/auth-context";
import { useGetGoals } from "@/src/api/api";
import { colors, font, type, radius, safeArea, spacing } from "@/src/theme/tokens";

const GOAL_LIMIT = 3; // free tier
const ROW_PADDING = { paddingVertical: 14, paddingHorizontal: 16 };

function SettingsRow({
  icon,
  label,
  href,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  href?: string;
  onPress?: () => void;
}) {
  const handlePress = href ? () => router.push(href as Href) : onPress;
  const isTappable = !!handlePress;

  const content = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 16, flex: 1 }}>
      <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: colors.stone[100], alignItems: "center", justifyContent: "center" }}>
        {icon}
      </View>
              <Text style={[type.caption, { color: colors.stone[700], flex: 1 }]} selectable>{label}</Text>
      <Icons.chevronForward size={16} color={colors.stone[300]} />
    </View>
  );

  if (isTappable) {
    return (
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          ...ROW_PADDING,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: "transparent",
          backgroundColor: pressed ? colors.stone[50] : "transparent",
          opacity: pressed ? 0.9 : 1,
        })}
      >
        {content}
      </Pressable>
    );
  }
  return <View style={{ flexDirection: "row", alignItems: "center", ...ROW_PADDING }}>{content}</View>;
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, clearSession } = useAuth();
  const { data } = useGetGoals({ query: { enabled: !!user } });
  const goals = data?.data?.goals ?? [];
  const goalCount = goals.length;
  const usagePct = Math.round((goalCount / GOAL_LIMIT) * 100);

  async function handleLogout() {
    await clearSession();
    router.replace("/(auth)/welcome");
  }

  const initials = user?.email ? user.email.slice(0, 2).toUpperCase() : "?";
  const displayName = user?.email?.split("@")[0] ?? "User";

  return (
    <ScreenBackground>
      {/* Back button */}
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
          gap: 24,
        }}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        {/* Profile header */}
        <Animated.View
          entering={FadeInDown.duration(280).easing(Easing.out(Easing.cubic))}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 20,
            marginBottom: 24,
          }}
        >
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              backgroundColor: colors.paper.white,
              borderWidth: 1,
              borderColor: colors.stone[100],
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={[type.h1, { fontFamily: font.bold, color: colors.stone[900] }]} selectable>{initials}</Text>
          </View>
          <View>
            <Text style={[type.h1, { color: colors.stone[900], marginBottom: 4 }]} selectable>{displayName}</Text>
            <View
              style={{
                alignSelf: "flex-start",
                paddingHorizontal: 8,
                paddingVertical: 4,
                backgroundColor: colors.stone[100],
                borderRadius: 8,
              }}
            >
              <Text style={[type.captionSmall, { color: colors.stone[500] }]} selectable>{user?.tier ?? "Free"} Member</Text>
            </View>
          </View>
        </Animated.View>

        {/* Usage meter */}
        <Animated.View
          entering={FadeInDown.duration(300).easing(Easing.out(Easing.cubic)).delay(50)}
          style={{
            backgroundColor: "rgba(255,255,255,0.8)",
            borderRadius: 16,
            padding: 20,
            borderWidth: 1,
            borderColor: "rgba(231,229,228,0.6)",
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 }}>
            <View>
              <Text style={[type.captionSmall, { fontFamily: font.bold, color: colors.stone[900], letterSpacing: 0.5 }]} selectable>GOAL LIMIT</Text>
              <Text style={[type.label, { fontFamily: font.regular, color: colors.stone[500], marginTop: 2 }]} selectable>You're hitting your capacity</Text>
            </View>
            <Text style={[type.captionSmall, { fontFamily: font.bold, color: colors.stone[800], fontVariant: ["tabular-nums"] as const }]} selectable>{goalCount} / {GOAL_LIMIT}</Text>
          </View>
          <View style={{ height: 8, width: "100%", backgroundColor: colors.stone[100], borderRadius: radius.full, overflow: "hidden" }}>
            <View style={{ height: "100%", width: `${Math.min(usagePct, 100)}%`, backgroundColor: colors.orange[500], borderRadius: radius.full }} />
          </View>
        </Animated.View>

        {/* Upgrade card */}
        <Animated.View entering={FadeInDown.duration(300).easing(Easing.out(Easing.cubic)).delay(75)}>
          <Pressable
            onPress={() => router.push("/pricing")}
            style={({ pressed }) => ({
              backgroundColor: colors.stone[900],
              borderRadius: radius.cardLg,
              padding: 24,
              overflow: "hidden",
              opacity: pressed ? 0.95 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
              shadowColor: "#1c1917",
              shadowOffset: { width: 0, height: 12 },
              shadowOpacity: 0.2,
              shadowRadius: 24,
              elevation: 8,
            })}
          >
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <Text style={[type.h2, { color: colors.paper.white, letterSpacing: 0.5 }]} selectable>Aether Pro</Text>
            </View>
            <Text style={[type.caption, { color: colors.stone[300], marginBottom: 24, lineHeight: 20 }]} selectable>
              Unlock unlimited goals, AI breakdowns, and premium data exports.
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text style={[type.h1, { color: colors.paper.white }]} selectable>$8<Text style={[type.captionSmall, { color: colors.stone[400] }]}> /mo</Text></Text>
              <View style={{ backgroundColor: colors.paper.white, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 }}>
                <Text style={[type.label, { fontFamily: font.bold, color: colors.stone[950] }]} selectable>UPGRADE</Text>
              </View>
            </View>
          </Pressable>
        </Animated.View>

        {/* Settings */}
        <Animated.View entering={FadeInDown.duration(300).easing(Easing.out(Easing.cubic)).delay(100)} style={{ gap: 8 }}>
          <Text style={[type.labelSmall, { color: colors.stone[400], paddingHorizontal: 8, marginBottom: 4 }]}>GENERAL</Text>
          <View style={{ borderRadius: 16, overflow: "hidden" }}>
            <SettingsRow icon={<Icons.map size={18} color={colors.stone[600]} />} label="Skills Mind" href="/skills-mind" />
            <SettingsRow icon={<Icons.notifications size={18} color={colors.stone[600]} />} label="Notifications" href="/notifications" />
            <SettingsRow icon={<Icons.pricetag size={18} color={colors.stone[600]} />} label="Plans & pricing" href="/pricing" />
          </View>
        </Animated.View>

        {/* Logout */}
        <Animated.View entering={FadeInDown.duration(300).easing(Easing.out(Easing.cubic)).delay(150)} style={{ marginTop: 8 }}>
          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => ({
              paddingVertical: 14,
              alignItems: "center",
              borderRadius: radius.button,
              borderCurve: "continuous",
              borderWidth: 1,
              borderColor: "rgba(185, 28, 28, 0.3)",
              backgroundColor: "rgba(185, 28, 28, 0.06)",
              opacity: pressed ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            })}
          >
            <Text style={[type.bodySmall, { fontFamily: font.semiBold, color: "#b91c1c" }]}>Log out</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </ScreenBackground>
  );
}

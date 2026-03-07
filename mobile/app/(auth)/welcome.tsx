import { ScreenBackground } from "@/components/ui/screen-background";
import { Link, router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { Pressable } from "react-native";

import { font, type, radius, safeArea, spacing } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/useTheme";

export default function WelcomeScreen() {
  const t = useTheme();

  return (
    <ScreenBackground>
      <ScrollView
        style={{ flex: 1 }}
      contentContainerStyle={{
        flexGrow: 1,
        padding: spacing.page,
        paddingBottom: safeArea.bottom + spacing.page,
        justifyContent: "center",
        minHeight: "100%",
      }}
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
    >
      <View style={{ alignItems: "center", marginBottom: 40 }}>
        <Text style={[type.display, { fontSize: 32, fontFamily: font.bold, color: t.textPrimary, textAlign: "center", marginBottom: 8 }]}>
          Aether Goals
        </Text>
        <Text style={[type.h3, { fontFamily: font.regular, color: t.textSecondary, textAlign: "center" }]} selectable>
          AI-powered task planning. Get started in seconds.
        </Text>
      </View>

      <View style={{ gap: 12 }}>
        {process.env.EXPO_OS === "ios" ? (
          <Pressable
            onPress={() => router.replace("/(auth)/sign-in")}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 16,
              paddingHorizontal: 24,
              backgroundColor: t.textPrimary,
              borderRadius: radius.button,
              borderCurve: "continuous",
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            })}
          >
            <Text style={[type.h3, { color: t.bgElevated }]}>Sign in with Apple</Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={() => router.replace("/(auth)/sign-in")}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 16,
            paddingHorizontal: 24,
            backgroundColor: t.bgElevated,
            borderRadius: radius.button,
            borderCurve: "continuous",
            borderWidth: 1,
            borderColor: t.separator,
            opacity: pressed ? 0.9 : 1,
            transform: [{ scale: pressed ? 0.98 : 1 }],
          })}
        >
          <Text style={[type.h3, { color: t.textPrimary }]}>Sign in with Google</Text>
        </Pressable>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 16, marginVertical: 8 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: t.separator }} />
          <Text style={[type.caption, { color: t.textSecondary }]}>or</Text>
          <View style={{ flex: 1, height: 1, backgroundColor: t.separator }} />
        </View>

        <Link href="/(auth)/sign-in" asChild>
          <Pressable
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 16,
              paddingHorizontal: 24,
              backgroundColor: t.bgElevated,
              borderRadius: radius.button,
              borderCurve: "continuous",
              borderWidth: 1,
              borderColor: t.separator,
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            })}
          >
            <Text style={[type.h3, { color: t.textPrimary }]}>Sign in with email</Text>
          </Pressable>
        </Link>

        <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 16 }}>
          <Text style={[type.bodySmall, { color: t.textSecondary }]}>New here? </Text>
          <Link href="/(auth)/register" asChild>
            <Pressable>
              <Text style={[type.bodySmall, { fontFamily: font.semiBold, color: t.textPrimary }]}>Create account</Text>
            </Pressable>
          </Link>
        </View>
      </View>
      </ScrollView>
    </ScreenBackground>
  );
}

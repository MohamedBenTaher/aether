import { ScreenBackground } from "@/components/ui/screen-background";
import { Link, router } from "expo-router";
import { useState } from "react";
import { Alert, KeyboardAvoidingView, ScrollView, Text, TextInput, View } from "react-native";
import { Pressable } from "react-native";

import { Icons } from "@/components/icons";
import { postAuthLogin } from "@/src/api/api";
import { useAuth } from "@/src/auth/auth-context";
import { font, type, radius, safeArea, spacing } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/useTheme";

export default function SignInScreen() {
  const t = useTheme();
  const { setSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignIn() {
    if (!email.trim() || !password) {
      Alert.alert("Error", "Please enter email and password.");
      return;
    }
    setLoading(true);
    try {
      const res = await postAuthLogin({
        email: email.trim(),
        password,
      });
      if (res.status === 200 && res.data?.token && res.data?.user) {
        await setSession(res.data.token, {
          id: res.data.user.id ?? "",
          email: res.data.user.email ?? "",
          tier: (res.data.user.tier as string) ?? "free",
        });
        router.replace("/(tabs)");
      } else {
        const errMsg = (res.data as { error?: string })?.error ?? "Please check your email and password.";
        Alert.alert("Sign in failed", errMsg);
      }
    } catch (e) {
      Alert.alert("Sign in failed", e instanceof Error ? e.message : "Please check your email and password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenBackground>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
      behavior={process.env.EXPO_OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          padding: spacing.page,
          paddingBottom: safeArea.bottom + spacing.page,
          justifyContent: "center",
        }}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.back()} style={{ flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", marginBottom: 24 }}>
          <Icons.back size={20} color={t.textSecondary} />
          <Text style={[type.h3, { fontFamily: font.regular, color: t.textSecondary }]}>Back</Text>
        </Pressable>
        <View style={{ marginBottom: 32 }}>
          <Text style={[type.h1, { fontFamily: font.bold, color: t.textPrimary, marginBottom: 8 }]}>Sign in</Text>
          <Text style={[type.bodySmall, { color: t.textSecondary }]}>Use your email and password to continue.</Text>
        </View>

        <View style={{ gap: 16 }}>
          <Text style={[type.bodySmall, { fontFamily: font.semiBold, color: t.textPrimary }]}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={t.inputPlaceholder}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            style={{
              paddingVertical: 14,
              paddingHorizontal: 16,
              ...type.body,
              backgroundColor: t.inputBg,
              borderRadius: radius.sm,
              borderCurve: "continuous",
              borderWidth: 1,
              borderColor: t.inputBorder,
              color: t.textPrimary,
            }}
          />

          <Text style={[type.bodySmall, { fontFamily: font.semiBold, color: t.textPrimary }]}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor={t.inputPlaceholder}
            secureTextEntry
            style={{
              paddingVertical: 14,
              paddingHorizontal: 16,
              ...type.body,
              backgroundColor: t.inputBg,
              borderRadius: radius.sm,
              borderCurve: "continuous",
              borderWidth: 1,
              borderColor: t.inputBorder,
              color: t.textPrimary,
            }}
          />

          <Pressable
            onPress={handleSignIn}
            disabled={loading}
            style={({ pressed }) => ({
              marginTop: 8,
              paddingVertical: 16,
              backgroundColor: t.textPrimary,
              borderRadius: radius.button,
              borderCurve: "continuous",
              alignItems: "center",
              opacity: loading ? 0.6 : pressed ? 0.9 : 1,
              transform: [{ scale: pressed && !loading ? 0.98 : 1 }],
            })}
          >
            <Text style={[type.h3, { color: t.bgElevated }]}>
              {loading ? "Signing in…" : "Sign in"}
            </Text>
          </Pressable>
        </View>

        <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 24 }}>
          <Text style={[type.bodySmall, { color: t.textSecondary }]}>No account? </Text>
          <Link href="/(auth)/register" asChild>
            <Pressable>
              <Text style={[type.bodySmall, { fontFamily: font.semiBold, color: t.textPrimary }]}>Create one</Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  );
}

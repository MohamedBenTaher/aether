import { ScreenBackground } from "@/components/ui/screen-background";
import { Link, router } from "expo-router";
import { useState } from "react";
import { Alert, KeyboardAvoidingView, ScrollView, Text, TextInput, View } from "react-native";
import { Pressable } from "react-native";

import { Icons } from "@/components/icons";
import { postAuthRegister } from "@/src/api/api";
import { useAuth } from "@/src/auth/auth-context";
import { font, type, radius, safeArea, spacing } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/useTheme";

export default function RegisterScreen() {
  const t = useTheme();
  const { setSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!email.trim() || !password) {
      Alert.alert("Error", "Please enter email and password.");
      return;
    }
    if (password.length < 8) {
      Alert.alert("Error", "Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Password and confirm password do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await postAuthRegister({
        email: email.trim(),
        password,
      });
      if (res.status === 201 && res.data?.token && res.data?.user) {
        await setSession(res.data.token, {
          id: res.data.user.id ?? "",
          email: res.data.user.email ?? "",
          tier: (res.data.user.tier as string) ?? "free",
        });
        router.replace("/(tabs)");
      } else {
        const errMsg = (res.data as { error?: string })?.error ?? "Email may already be in use. Try signing in.";
        Alert.alert("Sign up failed", errMsg);
      }
    } catch (e) {
      Alert.alert(
        "Sign up failed",
        e instanceof Error ? e.message : "Email may already be in use. Try signing in."
      );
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
          <Text style={[type.h1, { fontFamily: font.bold, color: t.textPrimary, marginBottom: 8 }]}>Create account</Text>
          <Text style={[type.bodySmall, { color: t.textSecondary }]}>Use your email and a password (min 8 characters).</Text>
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
              borderWidth: 1,
              borderColor: t.inputBorder,
              color: t.textPrimary,
            }}
          />

          <Text style={[type.bodySmall, { fontFamily: font.semiBold, color: t.textPrimary }]}>Password</Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: t.inputBg,
              borderRadius: radius.sm,
              borderCurve: "continuous",
              borderWidth: 1,
              borderColor: t.inputBorder,
            }}
          >
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="At least 8 characters"
              placeholderTextColor={t.inputPlaceholder}
              secureTextEntry={!showPassword}
              style={{
                flex: 1,
                paddingVertical: 14,
                paddingHorizontal: 16,
                fontSize: 16,
                color: t.textPrimary,
              }}
            />
            <Pressable
              onPress={() => setShowPassword((v) => !v)}
              style={({ pressed }) => ({
                paddingHorizontal: 12,
                paddingVertical: 14,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <Text style={[type.caption, { color: t.textSecondary }]}>
                {showPassword ? "Hide" : "Show"}
              </Text>
            </Pressable>
          </View>

          <Text style={[type.bodySmall, { fontFamily: font.semiBold, color: t.textPrimary }]}>Confirm password</Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: t.inputBg,
              borderRadius: radius.sm,
              borderCurve: "continuous",
              borderWidth: 1,
              borderColor: t.inputBorder,
            }}
          >
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Repeat your password"
              placeholderTextColor={t.inputPlaceholder}
              secureTextEntry={!showConfirmPassword}
              style={{
                flex: 1,
                paddingVertical: 14,
                paddingHorizontal: 16,
                fontSize: 16,
                color: t.textPrimary,
              }}
            />
            <Pressable
              onPress={() => setShowConfirmPassword((v) => !v)}
              style={({ pressed }) => ({
                paddingHorizontal: 12,
                paddingVertical: 14,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <Text style={[type.caption, { color: t.textSecondary }]}>
                {showConfirmPassword ? "Hide" : "Show"}
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={handleRegister}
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
              {loading ? "Creating account…" : "Create account"}
            </Text>
          </Pressable>
        </View>

        <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 24 }}>
          <Text style={[type.bodySmall, { color: t.textSecondary }]}>Already have an account? </Text>
          <Link href="/(auth)/sign-in" asChild>
            <Pressable>
              <Text style={[type.bodySmall, { fontFamily: font.semiBold, color: t.textPrimary }]}>
                Sign in
              </Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  );
}

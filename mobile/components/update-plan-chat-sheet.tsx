import { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { updatePlanConversation } from "@/src/api/plans";
import { Icons } from "@/components/icons";
import { useQueryClient } from "@tanstack/react-query";
import { getGetGoalsGoalIdSubtasksQueryKey, getGetGoalsQueryKey } from "@/src/api/api";
import { colors, type, radius, safeArea, spacing } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/useTheme";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const SHEET_HEIGHT = Math.min(SCREEN_HEIGHT * 0.82, 640);

type ChatMessage = { role: "assistant" | "user"; text: string };

const INITIAL_PROMPT =
  "How would you like to update your plan? For example: make it shorter, longer, add a step, remove a step, or focus on a certain part.";

export type UpdatePlanChatSheetProps = {
  visible: boolean;
  onClose: () => void;
  goalId: string;
  onPlanUpdated?: () => void;
};

const DRAG_CLOSE_THRESHOLD = 120;
const VELOCITY_CLOSE_THRESHOLD = 0.4;

export function UpdatePlanChatSheet({
  visible,
  onClose,
  goalId,
  onPlanUpdated,
}: UpdatePlanChatSheetProps) {
  const t = useTheme();
  const queryClient = useQueryClient();
  const scrollRef = useRef<ScrollView>(null);
  const translateY = useRef(new Animated.Value(SHEET_HEIGHT)).current;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  const closeSheet = useCallback(() => {
    Animated.timing(translateY, {
      toValue: SHEET_HEIGHT,
      duration: 220,
      useNativeDriver: true,
    }).start(onClose);
  }, [onClose, translateY]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {},
      onPanResponderMove: (_, { dy }) => {
        if (dy >= 0) translateY.setValue(dy);
      },
      onPanResponderRelease: (_, { dy, vy }) => {
        const shouldClose = dy > DRAG_CLOSE_THRESHOLD || vy > VELOCITY_CLOSE_THRESHOLD;
        if (shouldClose) {
          Animated.timing(translateY, {
            toValue: SHEET_HEIGHT,
            duration: 200,
            useNativeDriver: true,
          }).start(onClose);
        } else {
          Animated.timing(translateY, {
            toValue: 0,
            duration: 280,
            useNativeDriver: true,
            easing: Easing.out(Easing.cubic),
          }).start();
        }
      },
    })
  ).current;

  useEffect(() => {
    if (!visible) {
      translateY.setValue(SHEET_HEIGHT);
      setMessages([]);
      setInputText("");
      setIsCreating(false);
    } else {
      translateY.setValue(SHEET_HEIGHT);
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }).start();
      if (messages.length === 0) {
        setMessages([{ role: "assistant", text: INITIAL_PROMPT }]);
      }
    }
  }, [visible]);

  const [inputText, setInputText] = useState("");
  const canType = !isCreating;

  const sendReply = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || !goalId) return;

      const newMessages: ChatMessage[] = [
        ...messages,
        { role: "user", text: trimmed },
      ];
      setMessages(newMessages);
      setIsCreating(true);

      const REQUEST_TIMEOUT_MS = 90000; // 90s so we never leave the user stuck

      try {
        const message_history = newMessages.map((m) => ({
          role: m.role,
          content: m.text,
        }));

        const res = await Promise.race([
          updatePlanConversation(goalId, { message_history }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("Request took too long. Try again.")), REQUEST_TIMEOUT_MS)
          ),
        ]);
        const data = res.data;

        if (data.type === "applied") {
          queryClient.invalidateQueries({ queryKey: getGetGoalsGoalIdSubtasksQueryKey(goalId) });
          queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
          onPlanUpdated?.();
          closeSheet();
          return;
        }

        if (data.type === "message" && typeof data.content === "string") {
          setMessages((m) => [...m, { role: "assistant", text: data.content }]);
        } else {
          setMessages((m) => [
            ...m,
            {
              role: "assistant",
              text: "Something went wrong. Try sending your request again.",
            },
          ]);
        }
      } catch (e) {
        console.error("[UpdatePlanChatSheet] Error:", e);
        setMessages((m) => [
          ...m,
          {
            role: "assistant",
            text: e instanceof Error ? e.message : "Something went wrong. Try again.",
          },
        ]);
      } finally {
        setIsCreating(false);
      }
    },
    [goalId, messages, queryClient, onPlanUpdated, closeSheet]
  );

  const handleSend = () => {
    if (!canType) return;
    sendReply(inputText);
    setInputText("");
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={closeSheet}
    >
      <View style={{ flex: 1 }}>
        <Pressable
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }}
          onPress={closeSheet}
        />
        <KeyboardAvoidingView
          behavior={process.env.EXPO_OS === "ios" ? "padding" : undefined}
          style={{ position: "absolute", bottom: 0, left: 0, right: 0 }}
        >
          <Animated.View
            style={{
              backgroundColor: t.bgElevated,
              borderTopLeftRadius: radius.card,
              borderTopRightRadius: radius.card,
              minHeight: 280,
              maxHeight: SHEET_HEIGHT,
              paddingBottom: safeArea.bottom + spacing.card,
              transform: [{ translateY }],
            }}
          >
            <View
              style={{
                alignItems: "center",
                paddingVertical: 16,
                paddingHorizontal: 24,
                borderBottomWidth: 1,
                borderBottomColor: t.separator,
              }}
              {...panResponder.panHandlers}
            >
                <View
                  style={{
                    width: 40,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: t.separator,
                  }}
                />
                <Text style={[type.h3, { color: t.textPrimary, marginTop: 12 }]}>
                  Update plan
                </Text>
              </View>

              <ScrollView
                ref={scrollRef}
                onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
                style={{ maxHeight: SHEET_HEIGHT - 180 }}
                contentContainerStyle={{ padding: spacing.page, paddingBottom: 16 }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {messages.map((msg, i) => (
                  <View
                    key={i}
                    style={{
                      alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                      maxWidth: "88%",
                      marginBottom: 12,
                    }}
                  >
                    <View
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 12,
                        borderRadius: radius.button,
                        borderCurve: "continuous",
                        backgroundColor:
                          msg.role === "user" ? t.textPrimary : t.inputBg,
                      }}
                    >
                      <Text
                        style={[type.bodySmall, { color: msg.role === "user" ? t.bgElevated : t.textPrimary }]}
                        selectable
                      >
                        {msg.text}
                      </Text>
                    </View>
                  </View>
                ))}
              </ScrollView>

              {canType && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-end",
                    gap: 8,
                    paddingHorizontal: spacing.page,
                    paddingTop: 8,
                  }}
                >
                  <TextInput
                    value={inputText}
                    onChangeText={setInputText}
                    placeholder="e.g. Make it shorter, add a step for research"
                    placeholderTextColor={t.inputPlaceholder}
                    style={[
                      type.body,
                      {
                        flex: 1,
                        paddingHorizontal: 16,
                        paddingVertical: 12,
                        backgroundColor: t.inputBg,
                        borderRadius: radius.button,
                        borderCurve: "continuous",
                        borderWidth: 1,
                        borderColor: t.inputBorder,
                        color: t.textPrimary,
                        maxHeight: 100,
                      },
                    ]}
                    multiline
                    onSubmitEditing={handleSend}
                    returnKeyType="send"
                    editable={canType}
                  />
                  <Pressable
                    onPress={handleSend}
                    disabled={!inputText.trim()}
                    style={({ pressed }) => ({
                      width: 48,
                      height: 48,
                      borderRadius: 24,
                      borderCurve: "continuous",
                      backgroundColor: t.textPrimary,
                      alignItems: "center",
                      justifyContent: "center",
                      opacity: inputText.trim() ? (pressed ? 0.9 : 1) : 0.4,
                    })}
                  >
                    <Icons.send color={t.bgElevated} size={20} />
                  </Pressable>
                </View>
              )}

              {isCreating && (
                <View style={{ paddingHorizontal: spacing.page, paddingTop: 8 }}>
                  <Text style={[type.bodySmall, { color: t.textSecondary }]}>
                    Updating your plan…
                  </Text>
                </View>
              )}
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

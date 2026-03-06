import Markdown from "react-native-markdown-display";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  postGoals,
  postGoalsGoalIdSubtasks,
} from "@/src/api/api";
import { generatePlan, goalConversation, type ConversationState, type PlanSubtaskItem } from "@/src/api/plans";
import { getGoalIcon, Icons } from "@/components/icons";
import { useQueryClient } from "@tanstack/react-query";
import { getGetGoalsQueryKey, getGetGoalsGoalIdSubtasksQueryKey } from "@/src/api/api";
import { colors, font, type, radius, safeArea, spacing } from "@/src/theme/tokens";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const SHEET_HEIGHT = Math.min(SCREEN_HEIGHT * 0.82, 640);

type ChatMessage = { role: "assistant" | "user"; text: string };

/** Draft plan shown when backend returns ready_to_plan; user taps "Create Plan" to confirm. */
type DraftPlan = {
  goal_description: string;
  goal_title?: string;
  goal_icon?: string;
  target_date_raw: string;
  target_date_resolved?: string;
  time_budget_minutes: number;
  extra_context: string;
};

const DRAFT_INTRO =
  "Here's a draft plan based on what you said. Tap **Create Plan** to continue, or tell me what to change.";

/** Only prompt defined on the frontend; the rest of the conversation is driven by the LLM. */
const INITIAL_PROMPT =
  "What goal do you want to work toward? Describe it in a sentence or two.";

export type AddGoalChatSheetProps = {
  visible: boolean;
  onClose: () => void;
  onGoalCreated?: (goalId: string, options?: { generating?: boolean }) => void;
};

const DRAG_CLOSE_THRESHOLD = 120;
const VELOCITY_CLOSE_THRESHOLD = 0.4;

// Markdown styles
const markdownBase = {
  body: { ...type.bodySmall, fontSize: 15, lineHeight: 22 },
  strong: { fontFamily: font.bold },
};

const userMarkdown = {
  ...markdownBase,
  body: { ...markdownBase.body, color: colors.paper.white },
};

const assistantMarkdown = {
  ...markdownBase,
  body: { ...markdownBase.body, color: colors.ink[900] },
};

export function AddGoalChatSheet({ visible, onClose, onGoalCreated }: AddGoalChatSheetProps) {
  const queryClient = useQueryClient();
  const scrollRef = useRef<ScrollView>(null);
  const translateY = useRef(new Animated.Value(SHEET_HEIGHT)).current;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationState, setConversationState] = useState<ConversationState | null>(null);
  const [draft, setDraft] = useState<DraftPlan | null>(null);
  const [planPreview, setPlanPreview] = useState<PlanSubtaskItem[] | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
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

  const finishWithError = useCallback((msg: string) => {
    setMessages((m) => [...m, { role: "assistant", text: msg }]);
    setIsCreating(false);
  }, []);

  // Reset when sheet closes; seed first message when it opens; animate open/close
  useEffect(() => {
    if (!visible) {
      translateY.setValue(SHEET_HEIGHT);
      setMessages([]);
      setConversationState(null);
      setDraft(null);
      setPlanPreview(null);
      setPreviewLoading(false);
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

  const sendReply = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      // If user sends a message while draft is shown, clear draft and continue conversation
      if (draft) {
        setDraft(null);
        setPlanPreview(null);
        setPreviewLoading(false);
      }

      const newMessages: ChatMessage[] = [
        ...messages,
        { role: "user", text: trimmed },
      ];
      setMessages(newMessages);
      setIsCreating(true);

      try {
        const message_history = newMessages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.text,
        }));

        // Hint LLM to return structured plan if we just cleared a draft
        if (draft) {
          const last = message_history[message_history.length - 1];
          if (last?.role === "user") {
            last.content += "\n\n[System Note: I am modifying the draft. Please return the updated 'ready_to_plan' structure (tool call) with the changes applied. Do NOT just describe the changes in text.]";
          }
        }

        const convRes = await goalConversation({
          message_history,
          conversation_state: conversationState ?? undefined,
          prompt_params: {},
        });
        const data = convRes.data;

        if (data.updated_state) {
          setConversationState(data.updated_state);
        }

        if (data.type === "message") {
          setMessages((m) => [...m, { role: "assistant", text: data.content }]);
          setIsCreating(false);
          return;
        }

        // ready_to_plan: show draft card and "Create Plan" button; don't create goal yet
        setMessages((m) => [...m, { role: "assistant", text: DRAFT_INTRO }]);
        setDraft({
          goal_description: data.goal_description,
          goal_title: data.goal_title,
          goal_icon: data.goal_icon,
          target_date_raw: data.target_date_raw,
          target_date_resolved: data.target_date_resolved,
          time_budget_minutes: data.time_budget_minutes,
          extra_context: data.extra_context ?? "",
        });
        setIsCreating(false);
      } catch (e) {
        console.error("[AddGoalChatSheet] Error:", e);
        const errMsg = e instanceof Error ? e.message : "Something went wrong.";
        const isPlanUnavailable =
          errMsg.includes("503") ||
          errMsg.includes("404") ||
          errMsg.includes("not configured");
        if (isPlanUnavailable) {
          try {
            const fallbackPayload = {
              title: messages.find((m) => m.role === "user")?.text?.trim() ?? "",
              target_date: "today",
            };
            if (fallbackPayload.title) {
              const goalRes = await postGoals(fallbackPayload);
              const goalId = goalRes?.data?.id;
              if (goalId) {
                queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
                onGoalCreated?.(goalId);
                closeSheet();
                return;
              }
            }
          } catch {
            finishWithError("Could not create goal. Try again.");
            return;
          }
        }
        if (errMsg.toLowerCase().includes("could not understand the date")) {
          setMessages((m) => [
            ...m,
            {
              role: "assistant",
              text: "I couldn't interpret that date. Try saying it another way—e.g. \"next week\", \"by 2026-03-15\", or \"today\".",
            },
          ]);
          setIsCreating(false);
          return;
        }
        finishWithError(`${errMsg} Try again or create the goal from the form.`);
      }
    },
    [messages, conversationState, draft, queryClient, onGoalCreated, closeSheet, finishWithError]
  );

  // Speculatively generate plan when draft appears
  useEffect(() => {
    if (!draft || planPreview || previewLoading) return;
    setPreviewLoading(true);
    const d = draft;
    const resolvedDate = d.target_date_resolved ?? d.target_date_raw;
    const message_history = messages
      .concat({ role: "assistant", text: DRAFT_INTRO })
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.text }));

    (async () => {
      const payload = {
        goal_description: d.goal_description,
        target_date: d.target_date_raw,
        ...(resolvedDate ? { target_date_resolved: resolvedDate } : {}),
        skill_level: d.extra_context || undefined,
        message_history,
        time_budget_minutes: d.time_budget_minutes > 0 ? d.time_budget_minutes : undefined,
      };
      let lastErr: Error | null = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const planRes = await generatePlan(payload);
          if (draft) {
            setPlanPreview(planRes.data.subtasks ?? []);
          }
          lastErr = null;
          break;
        } catch (e) {
          lastErr = e instanceof Error ? e : new Error(String(e));
          if (attempt === 0) continue; // retry once on 500/truncated JSON
          console.error("[AddGoalChatSheet] Preview generation failed:", lastErr);
        }
      }
      if (draft) setPreviewLoading(false);
    })();
  }, [draft, messages, planPreview, previewLoading]);

  const [inputText, setInputText] = useState("");
  const canType = !isCreating;

  const handleSend = () => {
    if (!canType) return;
    sendReply(inputText);
    setInputText("");
  };

  const handleCreatePlan = useCallback(async () => {
    if (!draft) return;
    const d = draft;
    setDraft(null);
    setIsCreating(true);
    const resolvedDate = d.target_date_resolved ?? d.target_date_raw;
    const dateForGoalCreate = resolvedDate || "today";
    const displayTitle = (d.goal_title && d.goal_title.trim() !== "" ? d.goal_title : d.goal_description).trim();
    const goalPayload = {
      title: displayTitle,
      description: d.goal_description.trim(),
      target_date: dateForGoalCreate,
      ...(d.goal_icon?.trim() && { icon: d.goal_icon.trim() }),
    };
    if (!goalPayload.title) {
      setIsCreating(false);
      return;
    }
    try {
      const goalRes = await postGoals(goalPayload);
      const goalId = goalRes?.data?.id;
      if (!goalId) {
        queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
        closeSheet();
        return;
      }
      queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
      onGoalCreated?.(goalId, { generating: true });
      closeSheet();

      // If we already have the plan preview, use it immediately
      if (planPreview && planPreview.length > 0) {
        (async () => {
          try {
            for (let i = 0; i < planPreview.length; i++) {
              const s = planPreview[i];
              await postGoalsGoalIdSubtasks(goalId, {
                title: s.title ?? `Step ${i + 1}`,
                general_description: s.general_description ?? "",
                steps: s.steps ?? "",
                estimated_days: s.estimated_days,
                estimated_difficulty: s.estimated_difficulty ?? "",
                sort_order: s.sort_order ?? i,
                status: "pending",
                ...(s.estimated_duration_minutes != null && s.estimated_duration_minutes > 0
                  ? { estimated_duration_minutes: s.estimated_duration_minutes }
                  : {}),
              } as Parameters<typeof postGoalsGoalIdSubtasks>[1]);
            }
            queryClient.invalidateQueries({ queryKey: getGetGoalsGoalIdSubtasksQueryKey(goalId) });
            queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
          } catch (e) {
            console.error("[AddGoalChatSheet] Posting preview tasks:", e);
          }
        })();
        return;
      }

      // Otherwise, generate it now (fallback)
      const message_history = messages
        .concat({ role: "assistant", text: DRAFT_INTRO })
        .map((m) => ({ role: m.role as "user" | "assistant", content: m.text }));
      (async () => {
        try {
          const planRes = await generatePlan({
            goal_description: d.goal_description,
            target_date: d.target_date_raw,
            ...(resolvedDate ? { target_date_resolved: resolvedDate } : {}),
            skill_level: d.extra_context || undefined,
            message_history,
            time_budget_minutes: d.time_budget_minutes > 0 ? d.time_budget_minutes : undefined,
          });
          const plan = planRes.data;
          const subtasks = plan?.subtasks ?? [];
          for (let i = 0; i < subtasks.length; i++) {
            const s = subtasks[i];
            await postGoalsGoalIdSubtasks(goalId, {
              title: s.title ?? `Step ${i + 1}`,
              general_description: s.general_description ?? "",
              steps: s.steps ?? "",
              estimated_days: s.estimated_days,
              estimated_difficulty: s.estimated_difficulty ?? "",
              sort_order: s.sort_order ?? i,
              status: "pending",
              ...(s.estimated_duration_minutes != null && s.estimated_duration_minutes > 0
                ? { estimated_duration_minutes: s.estimated_duration_minutes }
                : {}),
            } as Parameters<typeof postGoalsGoalIdSubtasks>[1]);
          }
          queryClient.invalidateQueries({ queryKey: getGetGoalsGoalIdSubtasksQueryKey(goalId) });
          queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
        } catch (e) {
          console.error("[AddGoalChatSheet] Background plan generation:", e);
          queryClient.invalidateQueries({ queryKey: getGetGoalsGoalIdSubtasksQueryKey(goalId) });
        }
      })();
    } catch (e) {
      console.error("[AddGoalChatSheet] Create plan:", e);
      setIsCreating(false);
    }
  }, [draft, messages, queryClient, onGoalCreated, closeSheet, planPreview]);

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
              backgroundColor: colors.paper.white,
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
                borderBottomColor: colors.paper[200],
              }}
              {...panResponder.panHandlers}
            >
                <View
                  style={{
                    width: 40,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: colors.paper[200],
                  }}
                />
                <Text style={[type.h3, { color: colors.ink[900], marginTop: 12 }]}>
                  New goal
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
                        paddingVertical: 8,
                        borderRadius: radius.button,
                        borderCurve: "continuous",
                        backgroundColor:
                          msg.role === "user" ? colors.ink[900] : colors.paper[100],
                      }}
                    >
                      <Markdown
                        style={msg.role === "user" ? userMarkdown : assistantMarkdown}
                      >
                        {msg.text}
                      </Markdown>
                    </View>
                  </View>
                ))}
                {draft ? (
                  <View style={{ alignSelf: "stretch", marginBottom: 12 }}>
                    <View
                      style={{
                        borderRadius: radius.card,
                        borderCurve: "continuous",
                        borderWidth: 1,
                        borderColor: colors.paper[200],
                        backgroundColor: colors.paper.white,
                        overflow: "hidden",
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.04,
                        shadowRadius: 12,
                        elevation: 2,
                      }}
                    >
                      <View style={{ padding: spacing.card, paddingBottom: 12 }}>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 }}>
                          <View
                            style={{
                              width: 40,
                              height: 40,
                              borderRadius: 12,
                              backgroundColor: colors.orange[50],
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {(() => {
                              const GoalIcon = getGoalIcon(draft.goal_icon);
                              return <GoalIcon size={20} color={colors.orange[600]} />;
                            })()}
                          </View>
                          <View style={{ flex: 1, minWidth: 0 }}>
                            <Text
                              style={[type.body, { fontFamily: font.semiBold, color: colors.ink[900] }]}
                              numberOfLines={2}
                              selectable
                            >
                              {(draft.goal_title && draft.goal_title.trim() !== "" ? draft.goal_title : draft.goal_description).trim()}
                            </Text>
                            <Text
                              style={[type.captionSmall, { color: colors.ink[600], marginTop: 2 }]}
                              selectable
                            >
                              {draft.target_date_resolved
                                ? new Date(draft.target_date_resolved + "T12:00:00").toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  })
                                : draft.target_date_raw || "Set date"}
                            </Text>
                          </View>
                        </View>

                        {/* Plan Preview */}
                        <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.stone[100] }}>
                          <Text style={[type.label, { color: colors.stone[500], marginBottom: 8 }]}>MILESTONES</Text>
                          {previewLoading ? (
                            <View style={{ gap: 8 }}>
                              <View style={{ height: 16, width: "70%", backgroundColor: colors.stone[100], borderRadius: 4 }} />
                              <View style={{ height: 16, width: "50%", backgroundColor: colors.stone[100], borderRadius: 4 }} />
                              <View style={{ height: 16, width: "60%", backgroundColor: colors.stone[100], borderRadius: 4 }} />
                            </View>
                          ) : planPreview && planPreview.length > 0 ? (
                            <View style={{ gap: 8 }}>
                              {planPreview.slice(0, 3).map((s, i) => (
                                <View key={i} style={{ flexDirection: "row", gap: 8 }}>
                                  <Text style={[type.caption, { color: colors.orange[500], fontFamily: font.bold }]}>{i + 1}.</Text>
                                  <Text style={[type.caption, { color: colors.stone[700], flex: 1 }]} numberOfLines={1}>{s.title}</Text>
                                </View>
                              ))}
                              {planPreview.length > 3 && (
                                <Text style={[type.captionSmall, { color: colors.stone[400], marginTop: 2 }]}>+ {planPreview.length - 3} more</Text>
                              )}
                            </View>
                          ) : (
                            <Text style={[type.caption, { color: colors.stone[400], fontStyle: "italic" }]}>Generating plan...</Text>
                          )}
                        </View>
                      </View>
                      <Pressable
                        onPress={handleCreatePlan}
                        disabled={isCreating}
                        style={({ pressed }) => ({
                          marginHorizontal: 4,
                          marginBottom: 4,
                          paddingVertical: 14,
                          borderRadius: 20,
                          borderCurve: "continuous",
                          backgroundColor: colors.ink[900],
                          alignItems: "center",
                          justifyContent: "center",
                          opacity: isCreating ? 0.7 : pressed ? 0.9 : 1,
                        })}
                      >
                        <Text style={[type.caption, { fontFamily: font.bold, color: colors.paper.white, letterSpacing: 1 }]}>
                          CREATE PLAN
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ) : null}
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
                    placeholder="e.g. Ship my app, in 2 hours"
                    placeholderTextColor={colors.ink[600]}
                    style={[
                      type.body,
                      {
                        flex: 1,
                        paddingHorizontal: 16,
                        paddingVertical: 12,
                        backgroundColor: colors.paper[50],
                        borderRadius: radius.button,
                        borderCurve: "continuous",
                        borderWidth: 1,
                        borderColor: colors.paper[200],
                        color: colors.ink[900],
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
                      backgroundColor: colors.ink[900],
                      alignItems: "center",
                      justifyContent: "center",
                      opacity: inputText.trim() ? (pressed ? 0.9 : 1) : 0.4,
                    })}
                  >
                    <Icons.send color={colors.paper.white} size={20} />
                  </Pressable>
                </View>
              )}

              {isCreating && (
                <View style={{ paddingHorizontal: spacing.page, paddingTop: 8 }}>
                  <Text style={[type.bodySmall, { color: colors.ink[600] }]}>
                    Creating your goal…
                  </Text>
                </View>
              )}
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

import Markdown from "react-native-markdown-display";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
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
import { colors, font, type, safeArea, shadow, spacing } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/useTheme";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
/** Tall sheet (~88% screen) — matches paper / Aura layout */
const SHEET_HEIGHT = Math.min(SCREEN_HEIGHT * 0.88, 780);
const SHEET_TOP_RADIUS = 32;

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

export function AddGoalChatSheet({ visible, onClose, onGoalCreated }: AddGoalChatSheetProps) {
  const t = useTheme();
  const queryClient = useQueryClient();

  const assistantMarkdown = {
    body: { ...type.bodySmall, fontSize: 15, lineHeight: 22, color: t.textPrimary },
    strong: { fontFamily: font.bold, color: t.textPrimary },
  };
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
            const raw = planRes.data.subtasks ?? [];
            setPlanPreview(
              [...raw].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
            );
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

  const handleSend = () => {
    if (isCreating) return;
    sendReply(inputText);
    setInputText("");
  };

  const visibleMessages = messages.filter((msg) => !(draft && msg.text === DRAFT_INTRO));

  const overlayTint =
    t.mode === "dark" ? "rgba(0,0,0,0.55)" : "rgba(28, 28, 30, 0.38)";
  const assistantBubbleBg =
    t.mode === "light" ? colors.paper[100] : "rgba(255,255,255,0.14)";
  /** Never use `t.textPrimary` as a fill in dark mode — it's white. */
  const userBubbleBg = t.mode === "light" ? colors.stone[900] : t.accent;
  /** Warm paper text on ink (light); pure white on accent (dark). */
  const userBubbleText = t.mode === "light" ? t.card : colors.paper.white;
  const userMarkdown = {
    body: { ...type.bodySmall, fontSize: 15, lineHeight: 22, color: userBubbleText },
    strong: { fontFamily: font.bold, color: userBubbleText },
  };
  /** Primary actions: ink in light, brand accent in dark (readable on both). */
  const ctaBackground = t.mode === "light" ? t.textPrimary : t.accent;
  const onCtaColor = colors.paper.white;
  const draftCardSurface =
    t.mode === "light" ? t.bgElevated : "rgba(255,255,255,0.07)";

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

  const draftGoalLine = draft
    ? (draft.goal_title && draft.goal_title.trim() !== "" ? draft.goal_title : draft.goal_description).trim()
    : "";
  const draftDateLabel = draft
    ? draft.target_date_resolved
      ? new Date(draft.target_date_resolved + "T12:00:00").toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : draft.target_date_raw || "Set date"
    : "";

  /** Full ordered list for draft review (no truncation). */
  const orderedPlanPreview = useMemo(() => {
    if (!planPreview?.length) return [];
    return [...planPreview].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  }, [planPreview]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={closeSheet}
    >
      <View style={{ flex: 1 }}>
        <Pressable style={{ flex: 1, backgroundColor: overlayTint }} onPress={closeSheet} />
        <KeyboardAvoidingView
          behavior={process.env.EXPO_OS === "ios" ? "padding" : undefined}
          style={{ position: "absolute", bottom: 0, left: 0, right: 0 }}
        >
          <Animated.View
            style={{
              height: SHEET_HEIGHT,
              backgroundColor: t.card,
              borderTopLeftRadius: SHEET_TOP_RADIUS,
              borderTopRightRadius: SHEET_TOP_RADIUS,
              overflow: "hidden",
              transform: [{ translateY }],
              ...(t.mode === "light" ? shadow.lifted : {}),
              ...(t.mode === "dark"
                ? {
                    borderTopWidth: 1,
                    borderTopColor: t.separator,
                  }
                : {}),
            }}
          >
            <View style={{ flex: 1 }}>
              {/* Header + drag handle */}
              <View
                style={{
                  alignItems: "center",
                  paddingTop: 12,
                  paddingBottom: 16,
                  paddingHorizontal: spacing.page,
                  borderBottomWidth: 1,
                  borderBottomColor: t.separator,
                }}
                {...panResponder.panHandlers}
              >
                <View
                  style={{
                    width: 40,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: t.separator,
                    marginBottom: 16,
                  }}
                />
                <Text
                  style={[
                    type.body,
                    {
                      fontFamily: font.medium,
                      color: t.textPrimary,
                      letterSpacing: -0.2,
                    },
                  ]}
                >
                  New goal
                </Text>
              </View>

              <ScrollView
                ref={scrollRef}
                onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
                style={{ flex: 1 }}
                contentContainerStyle={{
                  paddingHorizontal: 20,
                  paddingTop: 20,
                  paddingBottom: 20,
                  flexGrow: 1,
                }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {visibleMessages.map((msg, i) => (
                  <View
                    key={`${msg.role}-${i}-${msg.text.slice(0, 24)}`}
                    style={{
                      alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                      maxWidth: "85%",
                      marginBottom: 16,
                    }}
                  >
                    <View
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 12,
                        borderRadius: 16,
                        borderCurve: "continuous",
                        backgroundColor: msg.role === "user" ? userBubbleBg : assistantBubbleBg,
                        ...(msg.role === "assistant"
                          ? { borderTopLeftRadius: 5 }
                          : { borderTopRightRadius: 5 }),
                      }}
                    >
                      <Markdown style={msg.role === "user" ? userMarkdown : assistantMarkdown}>
                        {msg.text}
                      </Markdown>
                    </View>
                  </View>
                ))}

                {draft ? (
                  <View style={{ alignSelf: "stretch", marginBottom: 8, marginTop: 4 }}>
                    <View
                      style={{
                        borderRadius: 20,
                        borderCurve: "continuous",
                        borderWidth: 1,
                        borderColor: t.cardBorder,
                        backgroundColor: draftCardSurface,
                        overflow: "hidden",
                        ...(t.mode === "light" ? shadow.card : { elevation: 2 }),
                      }}
                    >
                      <View style={{ padding: spacing.card, paddingBottom: 12 }}>
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 12,
                            marginBottom: 16,
                          }}
                        >
                          <View
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: 16,
                              backgroundColor: t.inputBg,
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {(() => {
                              const GoalIcon = getGoalIcon(draft.goal_icon);
                              return <GoalIcon size={18} color={t.accentSecondary} />;
                            })()}
                          </View>
                          <View style={{ flex: 1, minWidth: 0 }}>
                            <Text
                              style={[
                                type.bodySmall,
                                { fontFamily: font.medium, color: t.textPrimary, letterSpacing: -0.15 },
                              ]}
                              numberOfLines={1}
                            >
                              {`Here's a draft plan`}
                            </Text>
                            <Text
                              style={[type.captionSmall, { color: t.textSecondary, marginTop: 3 }]}
                              numberOfLines={2}
                              selectable
                            >
                              {draftGoalLine}
                              {draftDateLabel ? ` • ${draftDateLabel}` : ""}
                            </Text>
                          </View>
                        </View>

                        <View
                          style={{
                            paddingTop: 16,
                            borderTopWidth: 1,
                            borderTopColor: t.separator,
                            borderStyle: "dashed",
                          }}
                        >
                          <Text
                            style={[
                              type.captionSmall,
                              {
                                fontFamily: font.medium,
                                color: t.textMuted,
                                letterSpacing: 2,
                                textTransform: "uppercase",
                                marginBottom: 10,
                              },
                            ]}
                          >
                            Milestones
                          </Text>
                          {previewLoading ? (
                            <View style={{ gap: 12 }}>
                              {[0, 1, 2, 3, 4].map((i) => (
                                <View key={i} style={{ gap: 6 }}>
                                  <View
                                    style={{
                                      height: 14,
                                      width: `${68 + (i % 3) * 8}%`,
                                      maxWidth: "100%",
                                      backgroundColor: t.separator,
                                      borderRadius: 4,
                                      opacity: 0.65,
                                    }}
                                  />
                                  <View
                                    style={{
                                      height: 12,
                                      width: "85%",
                                      backgroundColor: t.separator,
                                      borderRadius: 4,
                                      opacity: 0.45,
                                    }}
                                  />
                                </View>
                              ))}
                            </View>
                          ) : orderedPlanPreview.length > 0 ? (
                            <View style={{ gap: 14 }}>
                              {orderedPlanPreview.map((s, idx) => {
                                const title = (s.title ?? `Step ${idx + 1}`).trim();
                                const desc = (s.general_description ?? "").trim();
                                const metaParts: string[] = [];
                                if (s.estimated_days != null && s.estimated_days > 0) {
                                  metaParts.push(`${s.estimated_days}d`);
                                }
                                if (s.estimated_duration_minutes != null && s.estimated_duration_minutes > 0) {
                                  const m = s.estimated_duration_minutes;
                                  metaParts.push(m >= 60 ? `${Math.round(m / 60)}h` : `${m}m`);
                                }
                                if (s.estimated_difficulty) {
                                  metaParts.push(s.estimated_difficulty);
                                }
                                const meta = metaParts.join(" · ");
                                return (
                                  <View
                                    key={`${s.sort_order ?? idx}-${idx}`}
                                    style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}
                                  >
                                    <Text
                                      style={[
                                        type.captionSmall,
                                        { fontFamily: font.semiBold, color: t.textMuted, marginTop: 1, minWidth: 22 },
                                      ]}
                                    >
                                      {idx + 1}.
                                    </Text>
                                    <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                                      <Text
                                        style={[
                                          type.captionSmall,
                                          {
                                            fontFamily: font.semiBold,
                                            color: t.textPrimary,
                                            lineHeight: 20,
                                          },
                                        ]}
                                        selectable
                                      >
                                        {title}
                                      </Text>
                                      {desc ? (
                                        <Text
                                          style={[type.captionSmall, { color: t.textSecondary, lineHeight: 18 }]}
                                          selectable
                                        >
                                          {desc}
                                        </Text>
                                      ) : null}
                                      {meta ? (
                                        <Text style={[type.captionSmall, { color: t.textMuted }]} selectable>
                                          {meta}
                                        </Text>
                                      ) : null}
                                    </View>
                                  </View>
                                );
                              })}
                              <Text style={[type.captionSmall, { color: t.textMuted, marginTop: 4 }]} selectable>
                                {orderedPlanPreview.length} task{orderedPlanPreview.length !== 1 ? "s" : ""} in this plan
                                — review above, then create or ask for changes in chat.
                              </Text>
                            </View>
                          ) : (
                            <Text style={[type.captionSmall, { color: t.textMuted, fontStyle: "italic" }]}>
                              Generating plan…
                            </Text>
                          )}
                        </View>
                      </View>
                      <View style={{ paddingHorizontal: 6, paddingBottom: 6 }}>
                        <Pressable
                          onPress={handleCreatePlan}
                          disabled={isCreating}
                          style={({ pressed }) => ({
                            paddingVertical: 11,
                            borderRadius: 14,
                            borderCurve: "continuous",
                            backgroundColor: ctaBackground,
                            alignItems: "center",
                            justifyContent: "center",
                            opacity: isCreating ? 0.65 : pressed ? 0.92 : 1,
                          })}
                        >
                          <Text
                            style={[
                              type.captionSmall,
                              {
                                fontFamily: font.medium,
                                color: onCtaColor,
                                letterSpacing: 1.2,
                              },
                            ]}
                          >
                            CREATE PLAN
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                ) : null}
              </ScrollView>

              {/* Composer */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  paddingHorizontal: 16,
                  paddingTop: 12,
                  paddingBottom: Math.max(safeArea.bottom, 12) + 8,
                  borderTopWidth: 1,
                  borderTopColor: t.separator,
                  backgroundColor: t.card,
                }}
              >
                <TextInput
                  value={inputText}
                  onChangeText={setInputText}
                  placeholder="e.g. Ship my app, in 2 hours"
                  placeholderTextColor={t.inputPlaceholder}
                  style={[
                    type.bodySmall,
                    {
                      flex: 1,
                      minHeight: 48,
                      maxHeight: 100,
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      backgroundColor: t.inputBg,
                      borderRadius: 16,
                      borderCurve: "continuous",
                      borderWidth: 1,
                      borderColor: t.inputBorder,
                      color: t.textPrimary,
                      opacity: isCreating ? 0.45 : 1,
                    },
                  ]}
                  multiline
                  onSubmitEditing={handleSend}
                  returnKeyType="default"
                  editable={!isCreating}
                />
                <Pressable
                  onPress={handleSend}
                  disabled={!inputText.trim() || isCreating}
                  style={({ pressed }) => ({
                    width: 48,
                    height: 48,
                    borderRadius: 16,
                    borderCurve: "continuous",
                    backgroundColor: ctaBackground,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: !inputText.trim() || isCreating ? 0.35 : pressed ? 0.88 : 1,
                  })}
                >
                  {isCreating ? (
                    <ActivityIndicator size="small" color={onCtaColor} />
                  ) : (
                    <Icons.arrowUp size={20} color={onCtaColor} />
                  )}
                </Pressable>
              </View>
            </View>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

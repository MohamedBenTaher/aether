import { ScreenBackground } from "@/components/ui/screen-background";
import { Icons } from "@/components/icons";
import {
  toCalendarEventsFromSubtasks,
  formatTimeRange,
  getWeekDates,
  getDayLabel,
  toLocalDateKey,
  type CalendarEvent,
} from "@/src/calendar/calendar-utils";
import {
  useGetGoals,
  usePatchSubtasksId,
  getGoalsGoalIdSubtasks,
  getGetGoalsGoalIdSubtasksQueryKey,
  getGetGoalsQueryKey,
} from "@/src/api/api";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/src/auth/auth-context";
import { font, type, radius, spacing } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/useTheme";
import type { Goal, Subtask } from "@/src/api/model";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const HOUR_HEIGHT = 64;
const MIN_HOUR = 6;
const MAX_HOUR = 22;
const HOURS_COUNT = MAX_HOUR - MIN_HOUR;
const TIMELINE_LABEL_WIDTH = 52;

function useGoalsList() {
  const { isAuthenticated } = useAuth();
  const { data } = useGetGoals({ query: { enabled: isAuthenticated } });
  const goals: Goal[] = data?.data?.goals ?? [];
  return goals;
}

function useAllSubtasks(goals: Goal[]) {
  const goalIds = goals.map((g) => g.id).filter(Boolean) as string[];
  const results = useQueries({
    queries: goalIds.map((goalId) => ({
      queryKey: getGetGoalsGoalIdSubtasksQueryKey(goalId),
      queryFn: () => getGoalsGoalIdSubtasks(goalId),
      enabled: !!goalId,
    })),
  });
  return results.flatMap((r) => r.data?.data?.subtasks ?? []);
}

const TIME_SLOTS = [9, 10, 11, 12, 13, 14, 15, 16, 17].map((h) => h * 60);

export default function CalendarScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const goals = useGoalsList();
  const [viewMode, setViewMode] = useState<"week" | "day">("day");
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [viewMonth, setViewMonth] = useState(() => new Date());

  const queryClient = useQueryClient();
  const allSubtasks = useAllSubtasks(goals);
  const goalTitleByGoalId = useMemo(
    () => Object.fromEntries(goals.map((g) => [g.id, g.title ?? "Goal"]).filter(([id]) => id)),
    [goals]
  );
  const events = useMemo(
    () =>
      toCalendarEventsFromSubtasks(allSubtasks, goalTitleByGoalId, {
        defaultStartHour: 9,
        defaultDurationMinutes: 60,
      }),
    [allSubtasks, goalTitleByGoalId]
  );
  const unscheduledSubtasks = useMemo(
    () => allSubtasks.filter((s) => !s.scheduled_date),
    [allSubtasks]
  );

  const patchSubtask = usePatchSubtasksId({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
        goals.forEach((g) => {
          if (g.id)
            queryClient.invalidateQueries({
              queryKey: getGetGoalsGoalIdSubtasksQueryKey(g.id),
            });
        });
      },
    },
  });
  const [rescheduleModal, setRescheduleModal] = useState<{
    subtaskId: string;
    goalId: string;
    title: string;
    dateKey: string;
    startMinutes: number;
  } | null>(null);

  const openReschedule = (ev: CalendarEvent) => {
    setRescheduleModal({
      subtaskId: ev.id,
      goalId: ev.goalId,
      title: ev.title,
      dateKey: ev.date,
      startMinutes: Math.round(ev.startHour * 60),
    });
  };
  const openScheduleUnscheduled = (st: Subtask) => {
    if (!st.id || !st.goal_id) return;
    setRescheduleModal({
      subtaskId: st.id,
      goalId: st.goal_id,
      title: st.title ?? "Untitled task",
      dateKey: toLocalDateKey(new Date()),
      startMinutes: 9 * 60,
    });
  };
  const saveReschedule = () => {
    if (!rescheduleModal) return;
    patchSubtask.mutate({
      id: rescheduleModal.subtaskId,
      data: {
        scheduled_date: rescheduleModal.dateKey,
        scheduled_start_minutes: rescheduleModal.startMinutes,
      },
    });
    setRescheduleModal(null);
  };

  const selectedDateKey = toLocalDateKey(selectedDate);
  const weekDates = useMemo(() => getWeekDates(viewMonth), [viewMonth]);
  const monthLabel = viewMonth.toLocaleDateString("en-US", { month: "long" });
  const headerDateLabel = selectedDate.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "long",
  });

  const eventsOnSelectedDay = useMemo(
    () => events.filter((e) => e.date === selectedDateKey),
    [events, selectedDateKey]
  );

  const goPrevMonth = () => {
    const d = new Date(viewMonth);
    d.setMonth(d.getMonth() - 1);
    setViewMonth(d);
  };
  const goNextMonth = () => {
    const d = new Date(viewMonth);
    d.setMonth(d.getMonth() + 1);
    setViewMonth(d);
  };
  const goPrevDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(d);
    setViewMonth(d);
  };
  const goNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(d);
    setViewMonth(d);
  };

  const timelineContentHeight = HOUR_HEIGHT * HOURS_COUNT;

  const topShellPadding =
    Math.max(insets.top, Platform.OS === "android" ? 28 : 0) + 16;

  return (
    <ScreenBackground>
      <View style={{ flex: 1, paddingTop: topShellPadding }}>
        {/* Header — matches (tabs) home shell spacing; stack header is off so bg is t.bg edge-to-edge */}
        <View
          style={{
            paddingHorizontal: spacing.page,
            paddingBottom: 12,
            gap: 4,
          }}
        >
          <Text
            style={[type.h1, { fontFamily: font.bold, color: t.textPrimary }]}
          >
            Calendar
          </Text>
          <Text style={[type.bodySmall, { color: t.textSecondary }]}>
            {headerDateLabel}
          </Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: 8,
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <Pressable
                onPress={() => {
                  setViewMode("week");
                  setViewMonth(selectedDate);
                }}
                style={{
                  paddingVertical: 8,
                  paddingHorizontal: 16,
                  borderRadius: radius.button,
                  backgroundColor:
                    viewMode === "week"
                      ? t.mode === "dark"
                        ? "rgba(255,255,255,0.15)"
                        : t.separator
                      : "transparent",
                }}
              >
                <Text
                  style={[
                    type.caption,
                    {
                      fontFamily: font.semiBold,
                      color:
                        viewMode === "week" ? t.textPrimary : t.textSecondary,
                    },
                  ]}
                >
                  Week
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setViewMode("day");
                  setViewMonth(selectedDate);
                }}
                style={{
                  paddingVertical: 8,
                  paddingHorizontal: 16,
                  borderRadius: radius.button,
                  backgroundColor:
                    viewMode === "day"
                      ? t.mode === "dark"
                        ? "rgba(255,255,255,0.15)"
                        : t.separator
                      : "transparent",
                }}
              >
                <Text
                  style={[
                    type.caption,
                    {
                      fontFamily: font.semiBold,
                      color:
                        viewMode === "day" ? t.textPrimary : t.textSecondary,
                    },
                  ]}
                >
                  Day
                </Text>
              </Pressable>
            </View>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <Pressable hitSlop={12} style={{ padding: 4 }}>
                <Icons.search size={22} color={t.iconDefault} />
              </Pressable>
              <Pressable hitSlop={12} style={{ padding: 4 }}>
                <Icons.filter size={22} color={t.iconDefault} />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Day nav (Day view) or Week strip (Week view) */}
        {viewMode === "day" ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              paddingVertical: 10,
              paddingHorizontal: spacing.page,
            }}
          >
            <Pressable onPress={goPrevDay} hitSlop={12} style={{ padding: 8 }}>
              <View style={{ transform: [{ rotate: "-90deg" }] }}>
                <Icons.chevronUp size={20} color={t.iconDefault} />
              </View>
            </Pressable>
            <Text
              style={[
                type.h3,
                { color: t.textPrimary, fontFamily: font.semiBold },
              ]}
            >
              {getDayLabel(selectedDate)}
            </Text>
            <Pressable onPress={goNextDay} hitSlop={12} style={{ padding: 8 }}>
              <Icons.chevronForward size={20} color={t.iconDefault} />
            </Pressable>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: spacing.page,
              gap: 8,
              paddingVertical: 10,
            }}
            style={{ maxHeight: 48 }}
          >
            {weekDates.map(({ date, label, key }) => {
              const isSelected = key === selectedDateKey;
              return (
                <Pressable
                  key={key}
                  onPress={() => setSelectedDate(date)}
                  style={{
                    paddingVertical: 8,
                    paddingHorizontal: 12,
                    borderRadius: radius.button,
                    backgroundColor: isSelected
                      ? t.mode === "dark"
                        ? "rgba(255,255,255,0.15)"
                        : t.separator
                      : "transparent",
                  }}
                >
                  <Text
                    style={[
                      type.captionSmall,
                      {
                        fontFamily: font.semiBold,
                        color: isSelected ? t.textPrimary : t.textSecondary,
                      },
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {/* Timeline + events */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingBottom: 160,
            flexGrow: 1,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={{ flexDirection: "row", minHeight: timelineContentHeight }}
          >
            {/* Hour labels */}
            <View style={{ width: TIMELINE_LABEL_WIDTH, paddingTop: 4 }}>
              {Array.from(
                { length: HOURS_COUNT + 1 },
                (_, i) => MIN_HOUR + i,
              ).map((h) => (
                <View
                  key={h}
                  style={{
                    height: HOUR_HEIGHT - 1,
                    justifyContent: "flex-start",
                    paddingTop: 2,
                  }}
                >
                  <Text
                    style={[
                      type.captionSmall,
                      {
                        color: t.textMuted,
                        fontFamily: font.medium,
                        fontSize: 11,
                      },
                    ]}
                  >
                    {h === 0
                      ? "12 AM"
                      : h === 12
                        ? "12 PM"
                        : h < 12
                          ? `${h} AM`
                          : `${h - 12} PM`}
                  </Text>
                </View>
              ))}
            </View>

            {/* Day view: single column with event cards */}
            {viewMode === "day" && (
              <View
                style={{
                  flex: 1,
                  paddingLeft: 12,
                  position: "relative",
                  height: timelineContentHeight,
                }}
              >
                {/* Grid lines */}
                {Array.from({ length: HOURS_COUNT }, (_, i) => (
                  <View
                    key={i}
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: i * HOUR_HEIGHT,
                      height: 1,
                      backgroundColor: t.separator,
                    }}
                  />
                ))}
                {eventsOnSelectedDay.map((ev) => {
                  const top = (ev.startHour - MIN_HOUR) * HOUR_HEIGHT + 4;
                  const height = Math.max(
                    44,
                    (ev.endHour - ev.startHour) * HOUR_HEIGHT - 8,
                  );
                  return (
                    <Pressable
                      key={ev.id}
                      onPress={() => openReschedule(ev)}
                      style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        top,
                        height,
                        backgroundColor: t.card,
                        borderRadius: radius.sm,
                        borderWidth: 1,
                        borderColor: t.cardBorder,
                        padding: 12,
                        justifyContent: "space-between",
                      }}
                    >
                      <View>
                        <Text
                          style={[
                            type.body,
                            {
                              fontFamily: font.semiBold,
                              color: t.textPrimary,
                              marginBottom: 4,
                            },
                          ]}
                          numberOfLines={2}
                        >
                          {ev.title}
                        </Text>
                        <Text
                          style={[
                            type.captionSmall,
                            { color: t.green, fontFamily: font.medium },
                          ]}
                          numberOfLines={1}
                        >
                          {ev.tag}
                        </Text>
                      </View>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <Text
                          style={[type.captionSmall, { color: t.textMuted }]}
                        >
                          {formatTimeRange(ev.startHour, ev.endHour)}
                        </Text>
                        <View style={{ flexDirection: "row", gap: 8 }}>
                          {ev.isStarred && (
                            <Icons.star size={14} color={t.red} />
                          )}
                          <Icons.repeat size={14} color={t.iconMuted} />
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}

            {/* Week view: 7 columns */}
            {viewMode === "week" && (
              <View style={{ flex: 1, flexDirection: "row", paddingLeft: 4 }}>
                {weekDates.map(({ key }) => {
                  const dayEvents = events.filter((e) => e.date === key);
                  return (
                    <View
                      key={key}
                      style={{
                        flex: 1,
                        position: "relative",
                        height: timelineContentHeight,
                        marginLeft: 2,
                      }}
                    >
                      {Array.from({ length: HOURS_COUNT }, (_, i) => (
                        <View
                          key={i}
                          style={{
                            position: "absolute",
                            left: 0,
                            right: 0,
                            top: i * HOUR_HEIGHT,
                            height: 1,
                            backgroundColor: t.separator,
                          }}
                        />
                      ))}
                      {dayEvents.map((ev) => {
                        const top = (ev.startHour - MIN_HOUR) * HOUR_HEIGHT + 2;
                        const height = Math.max(
                          36,
                          (ev.endHour - ev.startHour) * HOUR_HEIGHT - 4,
                        );
                        return (
                          <Pressable
                            key={ev.id}
                            onPress={() => openReschedule(ev)}
                            style={{
                              position: "absolute",
                              left: 0,
                              right: 2,
                              top,
                              height,
                              backgroundColor: t.card,
                              borderRadius: 6,
                              borderWidth: 1,
                              borderColor: t.cardBorder,
                              padding: 6,
                              justifyContent: "space-between",
                            }}
                          >
                            <Text
                              style={[
                                type.captionSmall,
                                {
                                  fontFamily: font.semiBold,
                                  color: t.textPrimary,
                                  fontSize: 10,
                                },
                              ]}
                              numberOfLines={2}
                            >
                              {ev.title}
                            </Text>
                            <Text
                              style={[
                                type.captionSmall,
                                {
                                  color: t.textMuted,
                                  fontSize: 9,
                                },
                              ]}
                              numberOfLines={1}
                            >
                              {formatTimeRange(ev.startHour, ev.endHour)}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </ScrollView>

        {/* Unscheduled tasks — tap to schedule */}
        {unscheduledSubtasks.length > 0 && (
          <View
            style={{
              position: "absolute",
              bottom: 100,
              left: spacing.page,
              right: spacing.page,
              gap: 8,
            }}
          >
            <Text
              style={[
                type.caption,
                { fontFamily: font.semiBold, color: t.textSecondary },
              ]}
            >
              Unscheduled tasks
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -spacing.page }}
              contentContainerStyle={{
                paddingHorizontal: spacing.page,
                gap: 8,
              }}
            >
              {unscheduledSubtasks.slice(0, 8).map((st) => (
                <Pressable
                  key={st.id}
                  onPress={() => openScheduleUnscheduled(st)}
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 16,
                    borderRadius: radius.full,
                    backgroundColor: t.card,
                    borderWidth: 1,
                    borderColor: t.cardBorder,
                  }}
                >
                  <Text
                    style={[
                      type.caption,
                      { fontFamily: font.medium, color: t.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {st.title ?? "Task"}
                  </Text>
                  <Text
                    style={[type.captionSmall, { color: t.textMuted }]}
                    numberOfLines={1}
                  >
                    {goalTitleByGoalId[st.goal_id ?? ""] ?? "Goal"}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Reschedule / Schedule modal */}
        <Modal
          visible={!!rescheduleModal}
          transparent
          animationType="fade"
          onRequestClose={() => setRescheduleModal(null)}
        >
          <Pressable
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.5)",
              justifyContent: "flex-end",
            }}
            onPress={() => setRescheduleModal(null)}
          >
            <Pressable
              style={{
                backgroundColor: t.bg,
                borderTopLeftRadius: 16,
                borderTopRightRadius: 16,
                paddingHorizontal: spacing.page,
                paddingTop: 20,
                paddingBottom: Math.max(insets.bottom, 24),
              }}
              onPress={(e) => e.stopPropagation()}
            >
              {rescheduleModal && (
                <>
                  <Text
                    style={[
                      type.h3,
                      {
                        fontFamily: font.semiBold,
                        color: t.textPrimary,
                        marginBottom: 4,
                      },
                    ]}
                  >
                    {rescheduleModal.title}
                  </Text>
                  <Text
                    style={[
                      type.captionSmall,
                      { color: t.textMuted, marginBottom: 16 },
                    ]}
                  >
                    {goalTitleByGoalId[rescheduleModal.goalId] ?? "Goal"}
                  </Text>
                  <Text
                    style={[
                      type.caption,
                      {
                        fontFamily: font.semiBold,
                        color: t.textSecondary,
                        marginBottom: 8,
                      },
                    ]}
                  >
                    Date
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      flexWrap: "wrap",
                      gap: 8,
                      marginBottom: 16,
                    }}
                  >
                    {[0, 1, 2, 3, 4, 5, 6].map((offset) => {
                      const d = new Date();
                      d.setDate(d.getDate() + offset);
                      const key = toLocalDateKey(d);
                      const isSelected = rescheduleModal.dateKey === key;
                      return (
                        <Pressable
                          key={key}
                          onPress={() =>
                            setRescheduleModal((m) =>
                              m ? { ...m, dateKey: key } : null,
                            )
                          }
                          style={{
                            paddingVertical: 8,
                            paddingHorizontal: 12,
                            borderRadius: radius.button,
                            backgroundColor: isSelected
                              ? t.mode === "dark"
                                ? "rgba(255,255,255,0.2)"
                                : t.separator
                              : "transparent",
                            borderWidth: 1,
                            borderColor: isSelected
                              ? t.textPrimary
                              : t.separator,
                          }}
                        >
                          <Text
                            style={[
                              type.captionSmall,
                              {
                                color: isSelected
                                  ? t.textPrimary
                                  : t.textSecondary,
                              },
                            ]}
                          >
                            {offset === 0
                              ? "Today"
                              : offset === 1
                                ? "Tomorrow"
                                : d.toLocaleDateString("en-US", {
                                    weekday: "short",
                                  })}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  <Text
                    style={[
                      type.caption,
                      {
                        fontFamily: font.semiBold,
                        color: t.textSecondary,
                        marginBottom: 8,
                      },
                    ]}
                  >
                    Time
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      flexWrap: "wrap",
                      gap: 8,
                      marginBottom: 24,
                    }}
                  >
                    {TIME_SLOTS.map((mins) => {
                      const isSelected = rescheduleModal.startMinutes === mins;
                      const hour = Math.floor(mins / 60);
                      const label =
                        hour === 0
                          ? "12AM"
                          : hour === 12
                            ? "12PM"
                            : hour < 12
                              ? `${hour}AM`
                              : `${hour - 12}PM`;
                      return (
                        <Pressable
                          key={mins}
                          onPress={() =>
                            setRescheduleModal((m) =>
                              m ? { ...m, startMinutes: mins } : null,
                            )
                          }
                          style={{
                            paddingVertical: 8,
                            paddingHorizontal: 12,
                            borderRadius: radius.button,
                            backgroundColor: isSelected
                              ? t.mode === "dark"
                                ? "rgba(255,255,255,0.2)"
                                : t.separator
                              : "transparent",
                          }}
                        >
                          <Text
                            style={[
                              type.captionSmall,
                              {
                                color: isSelected
                                  ? t.textPrimary
                                  : t.textSecondary,
                              },
                            ]}
                          >
                            {label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  <View style={{ flexDirection: "row", gap: 12 }}>
                    <Pressable
                      onPress={() =>
                        router.push(`/goal/${rescheduleModal.goalId}`)
                      }
                      style={{
                        flex: 1,
                        paddingVertical: 12,
                        borderRadius: radius.button,
                        borderWidth: 1,
                        borderColor: t.separator,
                        alignItems: "center",
                      }}
                    >
                      <Text
                        style={[
                          type.body,
                          { fontFamily: font.semiBold, color: t.textPrimary },
                        ]}
                      >
                        Open goal
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setRescheduleModal(null)}
                      style={{
                        flex: 1,
                        paddingVertical: 12,
                        borderRadius: radius.button,
                        backgroundColor: t.separator,
                        alignItems: "center",
                      }}
                    >
                      <Text
                        style={[
                          type.body,
                          { fontFamily: font.semiBold, color: t.textSecondary },
                        ]}
                      >
                        Cancel
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={saveReschedule}
                      style={{
                        flex: 1,
                        paddingVertical: 12,
                        borderRadius: radius.button,
                        backgroundColor: t.accent,
                        alignItems: "center",
                      }}
                    >
                      <Text
                        style={[
                          type.body,
                          { fontFamily: font.semiBold, color: "#fff" },
                        ]}
                      >
                        Save
                      </Text>
                    </Pressable>
                  </View>
                </>
              )}
            </Pressable>
          </Pressable>
        </Modal>

        {/* Bottom bar */}
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: spacing.page,
            paddingTop: 12,
            paddingBottom: Math.max(insets.bottom, 24),
            backgroundColor: t.bg,
            borderTopWidth: 1,
            borderTopColor: t.separator,
          }}
        >
          <Pressable
            onPress={() => router.back()}
            hitSlop={12}
            style={({ pressed }) => ({
              opacity: pressed ? 0.6 : 1,
              padding: 8,
            })}
          >
            <Icons.back size={24} color={t.iconDefault} />
          </Pressable>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 16,
            }}
          >
            <Pressable
              onPress={goPrevMonth}
              hitSlop={12}
              style={{ padding: 8 }}
            >
              <View style={{ transform: [{ rotate: "-90deg" }] }}>
                <Icons.chevronUp size={20} color={t.iconDefault} />
              </View>
            </Pressable>
            <Text
              style={[
                type.h3,
                { color: t.textPrimary, fontFamily: font.semiBold },
              ]}
            >
              {monthLabel}
            </Text>
            <Pressable
              onPress={goNextMonth}
              hitSlop={12}
              style={{ padding: 8 }}
            >
              <Icons.chevronForward size={20} color={t.iconDefault} />
            </Pressable>
          </View>
          <Pressable
            onPress={() => router.push("/(tabs)")}
            hitSlop={12}
            style={({ pressed }) => ({
              opacity: pressed ? 0.6 : 1,
              padding: 8,
              width: 40,
              alignItems: "flex-end",
            })}
          >
            <Icons.add size={26} color={t.accent} />
          </Pressable>
        </View>
      </View>
    </ScreenBackground>
  );
}

/**
 * Calendar event derived from a subtask (scheduled_date + scheduled_start_minutes) or legacy goal.
 */
export type CalendarEvent = {
  id: string;
  goalId: string;
  /** When from subtask, same as id (subtask id) */
  subtaskId?: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  startHour: number;
  endHour: number;
  /** Goal title or category (e.g. for subtask = parent goal title) */
  tag: string;
  isStarred?: boolean;
  isRecurring?: boolean;
  status?: string;
};

/** Format a Date to YYYY-MM-DD in local time (for consistent comparison with API dates). */
export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function toCalendarEvents(
  goals: { id?: string; title?: string; target_date?: string }[],
  options?: { defaultStartHour?: number; defaultDurationHours?: number; todayKey?: string }
): CalendarEvent[] {
  const startHour = options?.defaultStartHour ?? 9;
  const duration = options?.defaultDurationHours ?? 1;
  const todayKey = options?.todayKey ?? toLocalDateKey(new Date());
  const events: CalendarEvent[] = [];
  const dateToIndex: Record<string, number> = {};

  goals.forEach((g) => {
    if (!g.id) return;
    const date = g.target_date ?? todayKey;
    const idx = dateToIndex[date] ?? 0;
    dateToIndex[date] = idx + 1;
    const s = startHour + idx * duration;
    const e = s + duration;
    const tag = (g.title ?? "Goal")
      .replace(/\s+/g, "-")
      .replace(/[^a-zA-Z0-9-]/g, "");
    events.push({
      id: g.id,
      goalId: g.id,
      title: g.title ?? "Untitled goal",
      date,
      startHour: s,
      endHour: Math.min(e, 24),
      tag: tag || "Goal",
      isStarred: false,
      isRecurring: false,
    });
  });

  return events.sort(
    (a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour
  );
}

/** Build calendar events from subtasks that have scheduled_date set. */
export function toCalendarEventsFromSubtasks(
  subtasks: {
    id?: string;
    goal_id?: string;
    title?: string;
    scheduled_date?: string;
    scheduled_start_minutes?: number;
    estimated_duration_minutes?: number;
    status?: string;
  }[],
  goalTitleByGoalId: Record<string, string>,
  options?: { defaultStartHour?: number; defaultDurationMinutes?: number }
): CalendarEvent[] {
  const defaultStartHour = options?.defaultStartHour ?? 9;
  const defaultDurationMin = options?.defaultDurationMinutes ?? 60;
  const events: CalendarEvent[] = [];
  const dateToNextStart: Record<string, number> = {};

  subtasks.forEach((st) => {
    const date = st.scheduled_date;
    if (!date || !st.id || !st.goal_id) return;
    const durationMin = st.estimated_duration_minutes && st.estimated_duration_minutes > 0
      ? st.estimated_duration_minutes
      : defaultDurationMin;
    let startMinutes: number;
    if (st.scheduled_start_minutes != null && st.scheduled_start_minutes >= 0) {
      startMinutes = st.scheduled_start_minutes;
    } else {
      const next = dateToNextStart[date] ?? defaultStartHour * 60;
      startMinutes = next;
      dateToNextStart[date] = next + durationMin;
    }
    const startHour = startMinutes / 60;
    const endHour = Math.min(24, startHour + durationMin / 60);
    const goalTitle = goalTitleByGoalId[st.goal_id] ?? "Goal";
    events.push({
      id: st.id,
      goalId: st.goal_id,
      subtaskId: st.id,
      title: st.title ?? "Untitled task",
      date,
      startHour,
      endHour,
      tag: goalTitle,
      status: st.status,
    });
  });

  return events.sort(
    (a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour
  );
}

export function formatTimeRange(startHour: number, endHour: number): string {
  const fmt = (h: number) => {
    if (h === 0) return "12AM";
    if (h === 12) return "12PM";
    return h < 12 ? `${h}AM` : `${h - 12}PM`;
  };
  return `${fmt(startHour)} - ${fmt(endHour)}`;
}

export function getWeekDates(around: Date): { date: Date; label: string; key: string }[] {
  const d = new Date(around);
  const day = d.getDay();
  const start = new Date(d);
  start.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
  const out: { date: Date; label: string; key: string }[] = [];
  for (let i = 0; i < 7; i++) {
    const x = new Date(start);
    x.setDate(start.getDate() + i);
    const key = toLocalDateKey(x);
    const weekday = x.toLocaleDateString("en-US", { weekday: "short" }).charAt(0);
    const num = x.getDate().toString().padStart(2, "0");
    out.push({
      date: x,
      label: `${weekday} ${num}`,
      key,
    });
  }
  return out;
}

export function getDayLabel(date: Date): string {
  const day = date.toLocaleDateString("en-US", { weekday: "short" });
  const num = date.getDate().toString().padStart(2, "0");
  return `${day} ${num}`;
}

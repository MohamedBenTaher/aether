/**
 * Focus Recipes — different focus styles for tasks.
 * Context-aware suggestions (e.g. "Coding" → Deep Dive) can be added later via task tags.
 */
export type FocusRecipeId = "grind" | "deep_dive" | "quick_win" | "marathon";

export type FocusRecipe = {
  id: FocusRecipeId;
  label: string;
  description: string;
  /** Timer type for the focus screen */
  timer: "pomodoro" | "countdown" | "stopwatch";
  /** For countdown: duration in seconds. For pomodoro: work phase seconds (break is 5 min). */
  durationSeconds?: number;
  /** Pomodoro break length in seconds */
  breakSeconds?: number;
  /** Deep Dive: hide other tasks (single-task focus view) */
  hideOtherTasks?: boolean;
};

export const FOCUS_RECIPES: FocusRecipe[] = [
  {
    id: "grind",
    label: "The Grind",
    description: "25 min focus, 5 min break (Pomodoro)",
    timer: "pomodoro",
    durationSeconds: 25 * 60,
    breakSeconds: 5 * 60,
  },
  {
    id: "deep_dive",
    label: "The Deep Dive",
    description: "90 min block · only this task on screen",
    timer: "countdown",
    durationSeconds: 90 * 60,
    hideOtherTasks: true,
  },
  {
    id: "quick_win",
    label: "The Quick Win",
    description: "5 min procrastination buster",
    timer: "countdown",
    durationSeconds: 5 * 60,
  },
  {
    id: "marathon",
    label: "The Marathon",
    description: "Stopwatch (Flowtime) — track total time",
    timer: "stopwatch",
  },
];

export function getFocusRecipe(id: FocusRecipeId): FocusRecipe | undefined {
  return FOCUS_RECIPES.find((r) => r.id === id);
}

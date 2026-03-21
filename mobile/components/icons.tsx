/**
 * App icon set — Ionicons via @expo/vector-icons.
 * Use these names so we can swap the pack later from one place.
 */
import React from "react";
import Ionicons from "@expo/vector-icons/Ionicons";

const defaultSize = 22;
const defaultColor = "#1a1a1a";

export const Icons = {
  add: (props?: { size?: number; color?: string }) => (
    <Ionicons name="add" size={props?.size ?? 28} color={props?.color ?? defaultColor} />
  ),
  back: (props?: { size?: number; color?: string }) => (
    <Ionicons name="arrow-back" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  send: (props?: { size?: number; color?: string }) => (
    <Ionicons name="send" size={props?.size ?? 20} color={props?.color ?? defaultColor} />
  ),
  /** Up arrow — primary send affordance in chat composer */
  arrowUp: (props?: { size?: number; color?: string }) => (
    <Ionicons name="arrow-up" size={props?.size ?? 22} color={props?.color ?? defaultColor} />
  ),
  chevronDown: (props?: { size?: number; color?: string }) => (
    <Ionicons name="chevron-down" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  chevronUp: (props?: { size?: number; color?: string }) => (
    <Ionicons name="chevron-up" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  chevronForward: (props?: { size?: number; color?: string }) => (
    <Ionicons name="chevron-forward" size={props?.size ?? 20} color={props?.color ?? defaultColor} />
  ),
  checkmark: (props?: { size?: number; color?: string }) => (
    <Ionicons name="checkmark" size={props?.size ?? 18} color={props?.color ?? defaultColor} />
  ),
  checkbox: (props?: { size?: number; color?: string; completed?: boolean }) => (
    <Ionicons
      name={props?.completed ? "checkmark-circle" : "ellipse-outline"}
      size={props?.size ?? 24}
      color={props?.color ?? defaultColor}
    />
  ),
  trash: (props?: { size?: number; color?: string }) => (
    <Ionicons name="trash-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  pencil: (props?: { size?: number; color?: string }) => (
    <Ionicons name="pencil-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  calendar: (props?: { size?: number; color?: string }) => (
    <Ionicons name="calendar-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  time: (props?: { size?: number; color?: string }) => (
    <Ionicons name="time-outline" size={props?.size ?? 16} color={props?.color ?? defaultColor} />
  ),
  // Tab bar
  goals: (props?: { size?: number; color?: string }) => (
    <Ionicons name="flag-outline" size={props?.size ?? 24} color={props?.color ?? defaultColor} />
  ),
  plans: (props?: { size?: number; color?: string }) => (
    <Ionicons name="layers-outline" size={props?.size ?? 24} color={props?.color ?? defaultColor} />
  ),
  profile: (props?: { size?: number; color?: string }) => (
    <Ionicons name="person-outline" size={props?.size ?? 24} color={props?.color ?? defaultColor} />
  ),
  pricetag: (props?: { size?: number; color?: string }) => (
    <Ionicons name="pricetag-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  notifications: (props?: { size?: number; color?: string }) => (
    <Ionicons name="notifications-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  focus: (props?: { size?: number; color?: string }) => (
    <Ionicons name="timer-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  play: (props?: { size?: number; color?: string }) => (
    <Ionicons name="play" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  pause: (props?: { size?: number; color?: string }) => (
    <Ionicons name="pause" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  map: (props?: { size?: number; color?: string }) => (
    <Ionicons name="map-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  // Goal-type icons (for per-goal icon from AI)
  code: (props?: { size?: number; color?: string }) => (
    <Ionicons name="code-slash-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  book: (props?: { size?: number; color?: string }) => (
    <Ionicons name="book-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  fitness: (props?: { size?: number; color?: string }) => (
    <Ionicons name="barbell-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  rocket: (props?: { size?: number; color?: string }) => (
    <Ionicons name="rocket-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  school: (props?: { size?: number; color?: string }) => (
    <Ionicons name="school-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  briefcase: (props?: { size?: number; color?: string }) => (
    <Ionicons name="briefcase-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  heart: (props?: { size?: number; color?: string }) => (
    <Ionicons name="heart-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  bulb: (props?: { size?: number; color?: string }) => (
    <Ionicons name="bulb-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  settings: (props?: { size?: number; color?: string }) => (
    <Ionicons name="options-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  star: (props?: { size?: number; color?: string }) => (
    <Ionicons name="star" size={props?.size ?? 16} color={props?.color ?? defaultColor} />
  ),
  starOutline: (props?: { size?: number; color?: string }) => (
    <Ionicons name="star-outline" size={props?.size ?? 16} color={props?.color ?? defaultColor} />
  ),
  moon: (props?: { size?: number; color?: string }) => (
    <Ionicons name="moon-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  folder: (props?: { size?: number; color?: string }) => (
    <Ionicons name="folder-open-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  repeat: (props?: { size?: number; color?: string }) => (
    <Ionicons name="repeat-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  search: (props?: { size?: number; color?: string }) => (
    <Ionicons name="search-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
  filter: (props?: { size?: number; color?: string }) => (
    <Ionicons name="filter-outline" size={props?.size ?? defaultSize} color={props?.color ?? defaultColor} />
  ),
};

/** Icon keys that can be stored per goal (from AI). Must match backend allowedGoalIcons. */
export const GOAL_ICON_KEYS = [
  "goals",
  "code",
  "book",
  "fitness",
  "rocket",
  "school",
  "briefcase",
  "heart",
  "bulb",
  "map",
  "calendar",
  "focus",
  "plans",
] as const;

export type GoalIconKey = (typeof GOAL_ICON_KEYS)[number];

/** Resolve goal icon name from API to an icon component. Falls back to Icons.goals if unknown. */
export function getGoalIcon(iconName: string | undefined | null): (props?: { size?: number; color?: string }) => React.ReactNode {
  const key = (iconName ?? "").trim().toLowerCase();
  const fn = key && (Icons as Record<string, (props?: { size?: number; color?: string }) => React.ReactNode>)[key];
  return typeof fn === "function" ? fn : Icons.goals;
}

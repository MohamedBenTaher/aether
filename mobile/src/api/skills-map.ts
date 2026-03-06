/**
 * Skills Mind Map API (GET /me/skills-map, GET /me/skills-map/suggestions).
 * Uses the same apiClient for auth.
 */
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "./axios-instance";

export type SkillsMapSummary = {
  completed_goals: number;
  completed_tasks: number;
};

export type SkillLabel = {
  label: string;
  count: number;
};

export type SkillsMapResponse = {
  summary: SkillsMapSummary;
  skills: SkillLabel[];
  narrative?: string;
};

export type SuggestedGoalItem = {
  title: string;
  rationale: string;
};

export type SuggestionsResponse = {
  suggestions: SuggestedGoalItem[];
};

export async function getSkillsMap(): Promise<SkillsMapResponse> {
  const { data } = await apiClient.get<SkillsMapResponse>("/me/skills-map");
  return data;
}

export async function getSkillsMapSuggestions(): Promise<SuggestionsResponse> {
  const { data } = await apiClient.get<SuggestionsResponse>("/me/skills-map/suggestions");
  return data;
}

export const skillsMapQueryKey = ["me", "skills-map"] as const;
export const skillsMapSuggestionsQueryKey = ["me", "skills-map", "suggestions"] as const;

export function useSkillsMap(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: skillsMapQueryKey,
    queryFn: getSkillsMap,
    enabled: options?.enabled ?? true,
  });
}

export function useSkillsMapSuggestions(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: skillsMapSuggestionsQueryKey,
    queryFn: getSkillsMapSuggestions,
    enabled: options?.enabled ?? true,
  });
}

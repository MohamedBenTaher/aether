/**
 * Plan generation (POST /plans/generate) — not in generated api yet; use apiClient.
 */
import { apiClient } from "./axios-instance";

export type ChatMessageForPlan = {
  role: "user" | "assistant";
  content: string;
};

export type PlanPromptParams = {
  activity_type?: string;
  goal_scope?: string;
  recommended_recipe?: string;
  effort_required?: string;
};

export type GeneratePlanRequest = {
  goal_description: string;
  target_date: string; // YYYY-MM-DD or natural language
  target_date_resolved?: string; // when set (YYYY-MM-DD), backend uses it directly and does not parse target_date
  skill_level?: string;
  time_budget_minutes?: number;
  message_history?: ChatMessageForPlan[];
  prompt_params?: PlanPromptParams;
};

export type PlanSubtaskItem = {
  title?: string;
  general_description?: string;
  steps?: string;
  estimated_days?: number;
  estimated_duration_minutes?: number;
  estimated_difficulty?: string;
  sort_order?: number;
};

export type GeneratePlanResponse = {
  id?: string;
  summary?: string;
  frequency?: string;
  duration_days?: number;
  total_tasks?: number;
  explainability_text?: string;
  milestones?: unknown[];
  subtasks?: PlanSubtaskItem[];
  created_at?: string;
};

export async function generatePlan(
  body: GeneratePlanRequest
): Promise<{ data: GeneratePlanResponse; status: number }> {
  const res = await apiClient.post<GeneratePlanResponse>("/plans/generate", body);
  return { data: res.data, status: res.status };
}

/** Conversation state maintained by the LLM across turns; send back each time for continuity. */
export type ConversationState = {
  goal_description?: string;
  target_date_raw?: string;
  target_date_resolved?: string;
  time_budget_minutes?: number;
  extra_context?: string;
};

/** One turn of the LLM-driven add-goal conversation. Returns either a follow-up message or ready_to_plan. */
export type GoalConversationRequest = {
  message_history: ChatMessageForPlan[];
  conversation_state?: ConversationState | null;
  prompt_params?: PlanPromptParams;
};

export type GoalConversationResponse = {
  updated_state?: ConversationState;
} & (
  | { type: "message"; content: string }
  | {
      type: "ready_to_plan";
      goal_description: string;
      goal_title?: string;
      goal_icon?: string;
      target_date_raw: string;
      target_date_resolved?: string;
      time_budget_minutes: number;
      extra_context: string;
    }
);

export async function goalConversation(
  body: GoalConversationRequest
): Promise<{ data: GoalConversationResponse; status: number }> {
  const res = await apiClient.post<GoalConversationResponse>("/goals/conversation", body);
  return { data: res.data, status: res.status };
}

/** One turn of the update-plan conversation. Returns either a message or applied. */
export type UpdatePlanConversationResponse =
  | { type: "message"; content: string }
  | { type: "applied" };

export async function updatePlanConversation(
  goalId: string,
  body: { message_history: { role: string; content: string }[] }
): Promise<{ data: UpdatePlanConversationResponse; status: number }> {
  const res = await apiClient.post<UpdatePlanConversationResponse>(
    `/goals/${goalId}/update-plan`,
    body
  );
  return { data: res.data, status: res.status };
}

/** Replan a goal after user found a task too difficult. Returns updated goal. */
export async function replanGoal(
  goalId: string,
  subtaskTitle: string
): Promise<{ data: { id?: string; target_date?: string; [key: string]: unknown }; status: number }> {
  const res = await apiClient.post<{ id?: string; target_date?: string; [key: string]: unknown }>(
    `/goals/${goalId}/replan`,
    { subtask_title: subtaskTitle }
  );
  return { data: res.data, status: res.status };
}

/** Cancellation reason codes for soft-deleting a goal. */
export type DeletionReason =
  | "change_of_priorities"
  | "time_wasnt_enough"
  | "goal_was_too_hard"
  | "other";

export type CancelGoalBody = {
  deletion_reason: DeletionReason;
  deletion_reason_other?: string;
};

/** Soft-delete (cancel) a goal with optional reason. */
export async function cancelGoal(
  goalId: string,
  body: CancelGoalBody
): Promise<{ status: number }> {
  const res = await apiClient.delete(`/goals/${goalId}`, { data: body });
  return { status: res.status };
}

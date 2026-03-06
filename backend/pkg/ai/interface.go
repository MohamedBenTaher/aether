package ai

import (
	"context"
	"time"

	"aether/backend/internal/domain"
)

// ChatMessage is one turn in the conversation history.
type ChatMessage struct {
	Role    string `json:"role"`    // "user" or "assistant"
	Content string `json:"content"`
}

// PlanPromptParams are structured hints to improve the plan (parametrized prompting).
type PlanPromptParams struct {
	ActivityType       string `json:"activity_type"`        // e.g. "coding", "admin", "learning", "fitness", "general"
	GoalScope          string `json:"goal_scope"`            // "short_term" or "long_term"
	RecommendedRecipe  string `json:"recommended_recipe"`    // "grind", "deep_dive", "quick_win", "marathon", or ""
	EffortRequired     string `json:"effort_required"`       // "low", "medium", "high"
}

// GeneratePlanRequest is the input for plan generation.
type GeneratePlanRequest struct {
	GoalDescription    string
	TargetDate         time.Time
	TargetDateRaw      string   // e.g. "today", "in 2 hours"
	SkillLevel         string
	TimeBudgetMinutes  int      // when user said "in 2 hours", total minutes for the goal
	MessageHistory     []ChatMessage
	PromptParams       PlanPromptParams
}

// ReplanRequest is the input for replanning after user found a task too difficult.
type ReplanRequest struct {
	GoalTitle       string
	CurrentTarget   time.Time
	CurrentSubtasks []string // titles of existing subtasks
	TooDifficultTask string  // title of the task user found too hard
}

// PlanGenerator is the abstract AI interface; implemented by pkg/ai/groq and others.
type PlanGenerator interface {
	GeneratePlan(ctx context.Context, req GeneratePlanRequest) (*domain.Plan, error)
	Replan(ctx context.Context, req ReplanRequest) (*domain.Plan, error)
}

// ConversationState is the structured object the LLM maintains across turns. It is sent in every
// prompt so the LLM can update it from user messages and we use it to build the plan without
// brittle date parsing on the backend.
type ConversationState struct {
	GoalDescription    string `json:"goal_description"`
	TargetDateRaw      string `json:"target_date_raw"`
	TargetDateResolved string `json:"target_date_resolved"` // YYYY-MM-DD when the LLM can infer it (e.g. "end of the month" -> last day of month)
	TimeBudgetMinutes  int    `json:"time_budget_minutes"`
	ExtraContext       string `json:"extra_context"`
}

// GoalConversationRequest is the input for one turn of the goal-setting conversation.
// The LLM uses message_history + optional ConversationState + prompt_params to decide the next reply or ready_to_plan.
type GoalConversationRequest struct {
	MessageHistory []ChatMessage
	ConversationState *ConversationState // optional; accumulated state from previous turns
	PromptParams   PlanPromptParams
}

// GoalConversationResponse is the result of one conversation turn.
// Exactly one of Message or ReadyToPlan is set. UpdatedState is always set so the client can send it next turn.
type GoalConversationResponse struct {
	// UpdatedState is the state after this turn (merge of previous state + new info from user). Send it back next turn.
	UpdatedState *ConversationState
	// Message is the assistant's follow-up question or reply when more info is needed.
	Message *string
	// ReadyToPlan is set when the LLM has gathered enough to create a plan.
	ReadyToPlan *ReadyToPlanData
}

// ReadyToPlanData contains extracted fields when the conversation is ready to generate a plan.
type ReadyToPlanData struct {
	GoalDescription    string // clear goal summary (1–2 sentences for plan context)
	GoalTitle          string // short, polished display title (title case, 3–6 words, e.g. "Data structures and algorithms mastery")
	GoalIcon           string // icon name from app library (e.g. goals, code, book, fitness); empty = default
	TargetDateRaw      string // user's words, e.g. "today", "in 2 hours", "next week"
	TargetDateResolved string // YYYY-MM-DD when LLM inferred it (e.g. "by end of the month" -> 2026-02-28); use for plan to avoid backend date parse failures
	TimeBudgetMinutes  int    // e.g. 120 when user said "in 2 hours"; 0 otherwise
	ExtraContext       string // optional notes for the plan (experience, constraints, etc.)
}

// GoalConversationAgent drives the add-goal conversation; implemented by pkg/ai/groq.
type GoalConversationAgent interface {
	ConversationTurn(ctx context.Context, req GoalConversationRequest) (*GoalConversationResponse, error)
}

// UpdatePlanRequest is the input for one turn of the "update my plan" conversation (existing goal).
type UpdatePlanRequest struct {
	GoalTitle           string
	CurrentSubtaskTitles []string // existing step titles for context
	MessageHistory      []ChatMessage
}

// UpdatePlanResponse is the result of one update-plan turn.
type UpdatePlanResponse struct {
	// Message is the assistant's reply when more conversation is needed.
	Message *string
	// ReadyToApply is the revised subtasks when the user's request is clear and the model produced a new plan.
	ReadyToApply []domain.PlanSubtask
}

// UpdatePlanAgent drives the update-plan conversation; implemented by pkg/ai/groq.
type UpdatePlanAgent interface {
	UpdatePlanTurn(ctx context.Context, req UpdatePlanRequest) (*UpdatePlanResponse, error)
}

// SkillsMapAgent provides skill extraction and next-goal suggestions for the skills mind feature.
type SkillsMapAgent interface {
	// ExtractSkills returns skill/topic labels inferred from completed goal and task titles.
	ExtractSkills(ctx context.Context, goalTitles []string, taskTitles []string) ([]string, error)
	// SuggestNextGoals returns 1–3 concrete next goals with rationale based on skills and recent goals.
	SuggestNextGoals(ctx context.Context, skills []string, recentGoalTitles []string) ([]SuggestedGoal, error)
}

// SuggestedGoal is one suggested next goal with rationale.
type SuggestedGoal struct {
	Title    string
	Rationale string
}

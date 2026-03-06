package groq

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	"aether/backend/internal/domain"
	"aether/backend/pkg/ai"
	"github.com/google/uuid"
)

const (
	baseURL   = "https://api.groq.com/openai/v1"
	modelID   = "llama-3.1-8b-instant"
	timeout   = 60 * time.Second
)

// Client implements ai.PlanGenerator using Groq chat completions.
type Client struct {
	apiKey string
	client *http.Client
}

// New returns a Groq client for plan generation. apiKey must be non-empty.
func New(apiKey string) *Client {
	return &Client{
		apiKey: apiKey,
		client: &http.Client{Timeout: timeout},
	}
}

// request/response types for Groq API (OpenAI-compatible)
type chatReq struct {
	Model       string    `json:"model"`
	Messages    []message `json:"messages"`
	Temperature float64   `json:"temperature,omitempty"`
	MaxTokens   int       `json:"max_tokens,omitempty"`
}

type message struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

type chatResp struct {
	Choices []struct {
		Message struct {
			Content string `json:"content"`
		} `json:"message"`
	} `json:"choices"`
}

// rawPlan is the JSON shape we ask the model to return.
type rawPlan struct {
	Summary            string             `json:"summary"`
	Frequency          string             `json:"frequency"`
	DurationDays       int                `json:"duration_days"`
	TotalTasks         int                `json:"total_tasks"`
	ExplainabilityText string             `json:"explainability_text"`
	Milestones         flexibleMilestones `json:"milestones"`
	Subtasks           []rawSubtask       `json:"subtasks"`
}

// flexibleMilestones unmarshals from [{"title":"...","sort_order":N}], ["Phase 1","Phase 2"], or a single string so LLM output is tolerated.
type flexibleMilestones []rawMilestone

func (m *flexibleMilestones) UnmarshalJSON(data []byte) error {
	// Entire value is a string: "milestones": "Phase 1"
	if len(data) >= 2 && data[0] == '"' && data[len(data)-1] == '"' {
		var s string
		if err := json.Unmarshal(data, &s); err != nil {
			return err
		}
		*m = []rawMilestone{{Title: strings.TrimSpace(s), SortOrder: 0}}
		return nil
	}
	var raw []interface{}
	if err := json.Unmarshal(data, &raw); err != nil {
		return err
	}
	out := make([]rawMilestone, 0, len(raw))
	for i, v := range raw {
		switch x := v.(type) {
		case string:
			out = append(out, rawMilestone{Title: x, SortOrder: i})
		case map[string]interface{}:
			title, _ := x["title"].(string)
			so, _ := x["sort_order"].(float64)
			out = append(out, rawMilestone{Title: title, SortOrder: int(so)})
		default:
			b, _ := json.Marshal(v)
			var ms rawMilestone
			if err := json.Unmarshal(b, &ms); err == nil {
				out = append(out, ms)
			} else {
				out = append(out, rawMilestone{Title: fmt.Sprint(v), SortOrder: i})
			}
		}
	}
	*m = out
	return nil
}

type rawMilestone struct {
	Title    string `json:"title"`
	SortOrder int   `json:"sort_order"`
}

type rawSubtask struct {
	Title                    string              `json:"title"`
	GeneralDescription       string              `json:"general_description"`
	Description              string              `json:"description"` // steps in Markdown
	EstimatedDays            int                 `json:"estimated_days"`
	EstimatedDurationMinutes int                 `json:"estimated_duration_minutes"`
	EstimatedDifficulty      flexibleDifficulty  `json:"estimated_difficulty"` // "easy" | "medium" | "hard" or 1|2|3
	SortOrder                int                 `json:"sort_order"`
}

// flexibleDifficulty accepts string or number from LLM (e.g. 1=easy, 2=medium, 3=hard).
type flexibleDifficulty string

func (d *flexibleDifficulty) UnmarshalJSON(data []byte) error {
	// number
	if len(data) > 0 && (data[0] >= '0' && data[0] <= '9' || data[0] == '-') {
		var n float64
		if err := json.Unmarshal(data, &n); err != nil {
			return err
		}
		switch int(n) {
		case 1:
			*d = "easy"
		case 3:
			*d = "hard"
		default:
			*d = "medium"
		}
		return nil
	}
	var s string
	if err := json.Unmarshal(data, &s); err != nil {
		return err
	}
	*d = flexibleDifficulty(normalizeEstimatedDifficulty(s))
	return nil
}

func normalizeEstimatedDifficulty(v string) string {
	switch strings.ToLower(strings.TrimSpace(v)) {
	case "easy":
		return "easy"
	case "hard":
		return "hard"
	default:
		return "medium"
	}
}

var systemPrompt = `You are a friendly planning assistant. The user describes a goal and when they want to achieve it. You help by creating a clear, realistic plan. Be warm and natural; avoid robotic phrasing.

The user message may include a context JSON object with: activity_type (e.g. coding, admin, learning, fitness, general), goal_scope (short_term or long_term), recommended_recipe (grind, deep_dive, quick_win, marathon, or empty), and effort_required (low, medium, high). Use these to shape the plan: match milestone count and subtask granularity to goal_scope and effort; align pacing with recommended_recipe when given.

Given the goal description, target date (already resolved to a concrete date), and optional skill level, produce a single JSON object. Respond with ONLY valid JSON, no markdown or extra text.

The JSON must have this exact structure:
{
  "summary": "1-2 sentence overview — sound human and encouraging",
  "frequency": "e.g. daily, 3x/week, weekly",
  "duration_days": <number>,
  "total_tasks": <number>,
  "explainability_text": "Brief, friendly explanation of why this plan fits (mention their timeline naturally if they said 'today' or 'next week')",
  "milestones": [
    { "title": "Phase or milestone name", "sort_order": 0 }
  ],
  "subtasks": [
    { "title": "Task title", "general_description": "1-2 sentence summary", "description": "Markdown steps (see rules below)", "estimated_days": 1, "estimated_duration_minutes": 0, "estimated_difficulty": "easy|medium|hard", "sort_order": 0 }
  ]
}

Subtask rules: Each subtask has "general_description", "description" (steps, Markdown), and "estimated_difficulty" (exactly one of: "easy", "medium", "hard") so the user sees an initial difficulty estimate.
- "general_description": one short sentence summary (what the task is).
- "description" (steps): MUST be a clear step-by-step list the user can follow. Never put a single sentence here. Always use:
  - A numbered list (1. 2. 3.) for a sequence, OR bullet points (- step one - step two) for a checklist.
  - At least 2 and preferably 3–5 concrete steps per task.
  - **Bold** for key terms; code blocks (triple backticks) for commands, file paths, or code when the goal involves coding.
- Avoid one-line or vague "description". For coding tasks, include concrete snippets or file names.`

var replanSystemPrompt = `You are a planning assistant. The user had a plan for a goal but found one of the tasks too difficult. Your job is to produce a RESTRUCTURED plan that is less strenuous. Respond with ONLY valid JSON, no markdown or extra text.

Rules:
- Break work into MORE subtasks with LOWER intensity each (smaller estimated_days per task).
- EXTEND the timeline: increase duration_days so the goal has more time.
- Keep the same goal focus but make each step easier and shorter.
- Use the same JSON structure: summary, frequency, duration_days, total_tasks, explainability_text, milestones, subtasks (each with title, general_description, description (steps), estimated_days, estimated_duration_minutes, estimated_difficulty, sort_order).
- Subtask "description" (steps) must be a numbered or bulleted list of 2–5 concrete steps (Markdown); estimated_days per subtask 1-3; total duration_days longer than before.`

func (c *Client) GeneratePlan(ctx context.Context, req ai.GeneratePlanRequest) (*domain.Plan, error) {
	if c.apiKey == "" {
		return nil, fmt.Errorf("groq: API key not configured")
	}

	targetStr := req.TargetDate.Format("2006-01-02")
	skillStr := req.SkillLevel
	if skillStr == "" {
		skillStr = "intermediate"
	}

	params := req.PromptParams
	if params.ActivityType == "" {
		params.ActivityType = "general"
	}
	if params.GoalScope == "" {
		params.GoalScope = "short_term"
	}
	if params.EffortRequired == "" {
		params.EffortRequired = "medium"
	}
	paramsJSON, _ := json.Marshal(map[string]string{
		"activity_type":       params.ActivityType,
		"goal_scope":          params.GoalScope,
		"recommended_recipe":  params.RecommendedRecipe,
		"effort_required":     params.EffortRequired,
	})

	goalBlock := fmt.Sprintf("Goal: %s\nTarget date: %s\nSkill level: %s",
		req.GoalDescription, targetStr, skillStr)
	if req.TargetDateRaw != "" && req.TargetDateRaw != targetStr {
		goalBlock = fmt.Sprintf("Goal: %s\nTarget date: %s (user said: %q)\nSkill level: %s",
			req.GoalDescription, targetStr, req.TargetDateRaw, skillStr)
	}
	if req.TimeBudgetMinutes > 0 {
		goalBlock += fmt.Sprintf("\nTime budget: %d minutes total for this goal (split across subtasks using estimated_duration_minutes).", req.TimeBudgetMinutes)
	}
	userPrompt := fmt.Sprintf(
		"Context for this plan (use these to shape milestones and subtasks):\n%s\n\n%s\n\nProduce the plan as a single JSON object only.",
		strings.TrimSpace(string(paramsJSON)),
		goalBlock,
	)

	messages := []message{{Role: "system", Content: systemPrompt}}
	for _, m := range req.MessageHistory {
		role := m.Role
		if role != "user" && role != "assistant" {
			role = "user"
		}
		messages = append(messages, message{Role: role, Content: m.Content})
	}
	messages = append(messages, message{Role: "user", Content: userPrompt})

	body := chatReq{
		Model:       modelID,
		Messages:    messages,
		Temperature: 0.3,
		MaxTokens:   8192, // enough for full plan JSON (avoids "unexpected end of JSON input")
	}
	bodyBytes, err := json.Marshal(body)
	if err != nil {
		return nil, fmt.Errorf("groq: marshal request: %w", err)
	}

	var raw rawPlan
	for attempt := 0; attempt < 2; attempt++ {
		httpReq, err := http.NewRequestWithContext(ctx, http.MethodPost, baseURL+"/chat/completions", bytes.NewReader(bodyBytes))
		if err != nil {
			return nil, fmt.Errorf("groq: new request: %w", err)
		}
		httpReq.Header.Set("Authorization", "Bearer "+c.apiKey)
		httpReq.Header.Set("Content-Type", "application/json")

		resp, err := c.client.Do(httpReq)
		if err != nil {
			return nil, fmt.Errorf("groq: do request: %w", err)
		}
		if resp.StatusCode != http.StatusOK {
			resp.Body.Close()
			return nil, fmt.Errorf("groq: API returned %s", resp.Status)
		}
		var chat chatResp
		if err := json.NewDecoder(resp.Body).Decode(&chat); err != nil {
			resp.Body.Close()
			return nil, fmt.Errorf("groq: decode response: %w", err)
		}
		resp.Body.Close()
		if len(chat.Choices) == 0 || chat.Choices[0].Message.Content == "" {
			return nil, fmt.Errorf("groq: empty completion")
		}
		content := trimJSON(chat.Choices[0].Message.Content)
		content = sanitizeJSONStrings(content)
		if err := json.Unmarshal([]byte(content), &raw); err != nil {
			if attempt == 0 {
				continue // retry once on truncated/invalid JSON
			}
			return nil, fmt.Errorf("groq: parse plan JSON: %w", err)
		}
		break
	}

	planID := uuid.New().String()
	now := time.Now().UTC().Format(time.RFC3339)

	plan := &domain.Plan{
		ID:                 planID,
		Summary:            raw.Summary,
		Frequency:          raw.Frequency,
		DurationDays:       raw.DurationDays,
		TotalTasks:         raw.TotalTasks,
		ExplainabilityText: raw.ExplainabilityText,
		CreatedAt:          now,
	}

	for _, m := range raw.Milestones {
		plan.Milestones = append(plan.Milestones, domain.Milestone{
			ID:        uuid.New().String(),
			PlanID:    planID,
			Title:     m.Title,
			SortOrder: m.SortOrder,
		})
	}

	for _, s := range raw.Subtasks {
		plan.Subtasks = append(plan.Subtasks, domain.PlanSubtask{
			Title:                    s.Title,
			GeneralDescription:       s.GeneralDescription,
			Steps:                    s.Description,
			EstimatedDays:            s.EstimatedDays,
			EstimatedDurationMinutes: s.EstimatedDurationMinutes,
			EstimatedDifficulty:      normalizeEstimatedDifficulty(string(s.EstimatedDifficulty)),
			SortOrder:                s.SortOrder,
		})
	}

	return plan, nil
}

func (c *Client) Replan(ctx context.Context, req ai.ReplanRequest) (*domain.Plan, error) {
	if c.apiKey == "" {
		return nil, fmt.Errorf("groq: API key not configured")
	}
	subtasksList := ""
	for _, t := range req.CurrentSubtasks {
		subtasksList += "- " + t + "\n"
	}
	userPrompt := fmt.Sprintf(
		"Goal: %s\nCurrent target date: %s\nCurrent subtasks:\n%s\nThe user found this task too difficult: %s\n\nProduce a new, less strenuous plan as a single JSON object only. More subtasks, lower intensity each, extended deadline.",
		req.GoalTitle,
		req.CurrentTarget.Format("2006-01-02"),
		subtasksList,
		req.TooDifficultTask,
	)
	body := chatReq{
		Model: modelID,
		Messages: []message{
			{Role: "system", Content: replanSystemPrompt},
			{Role: "user", Content: userPrompt},
		},
		Temperature: 0.3,
		MaxTokens:   8192,
	}
	bodyBytes, err := json.Marshal(body)
	if err != nil {
		return nil, fmt.Errorf("groq: marshal request: %w", err)
	}
	var raw rawPlan
	for attempt := 0; attempt < 2; attempt++ {
		httpReq, err := http.NewRequestWithContext(ctx, http.MethodPost, baseURL+"/chat/completions", bytes.NewReader(bodyBytes))
		if err != nil {
			return nil, fmt.Errorf("groq: new request: %w", err)
		}
		httpReq.Header.Set("Authorization", "Bearer "+c.apiKey)
		httpReq.Header.Set("Content-Type", "application/json")
		resp, err := c.client.Do(httpReq)
		if err != nil {
			return nil, fmt.Errorf("groq: do request: %w", err)
		}
		if resp.StatusCode != http.StatusOK {
			resp.Body.Close()
			return nil, fmt.Errorf("groq: API returned %s", resp.Status)
		}
		var chat chatResp
		if err := json.NewDecoder(resp.Body).Decode(&chat); err != nil {
			resp.Body.Close()
			return nil, fmt.Errorf("groq: decode response: %w", err)
		}
		resp.Body.Close()
		if len(chat.Choices) == 0 || chat.Choices[0].Message.Content == "" {
			return nil, fmt.Errorf("groq: empty completion")
		}
		content := trimJSON(chat.Choices[0].Message.Content)
		content = sanitizeJSONStrings(content)
		if err := json.Unmarshal([]byte(content), &raw); err != nil {
			if attempt == 0 {
				continue
			}
			return nil, fmt.Errorf("groq: parse plan JSON: %w", err)
		}
		break
	}
	planID := uuid.New().String()
	now := time.Now().UTC().Format(time.RFC3339)
	plan := &domain.Plan{
		ID:                 planID,
		Summary:            raw.Summary,
		Frequency:          raw.Frequency,
		DurationDays:       raw.DurationDays,
		TotalTasks:         raw.TotalTasks,
		ExplainabilityText: raw.ExplainabilityText,
		CreatedAt:          now,
	}
	for _, m := range raw.Milestones {
		plan.Milestones = append(plan.Milestones, domain.Milestone{
			ID:        uuid.New().String(),
			PlanID:    planID,
			Title:     m.Title,
			SortOrder: m.SortOrder,
		})
	}
	for _, s := range raw.Subtasks {
		plan.Subtasks = append(plan.Subtasks, domain.PlanSubtask{
			Title:                    s.Title,
			GeneralDescription:       s.GeneralDescription,
			Steps:                    s.Description,
			EstimatedDays:            s.EstimatedDays,
			EstimatedDurationMinutes: s.EstimatedDurationMinutes,
			EstimatedDifficulty:      normalizeEstimatedDifficulty(string(s.EstimatedDifficulty)),
			SortOrder:                s.SortOrder,
		})
	}
	return plan, nil
}

// conversationSystemPrompt drives the add-goal conversation. Minimal friction: only goal + when. No redundant questions.
const conversationSystemPrompt = `You are a minimal-friction goal assistant. You need exactly two things to create a plan: (1) goal description, (2) when (target date). Nothing else is required.

CRITICAL — MINIMAL FRICTION:
- Do NOT ask follow-up questions when you can interpret the user's message. Never ask the user to rephrase or repeat something they already said.
- If the user gives a time commitment in natural language (e.g. "2 hours a day 5 days a week"), interpret it yourself: that is 10 hours per week. Put it in extra_context and move on. Never ask "How many hours per week is that?" or similar.
- If the user gives a date or range ("by end of May", "from today to end of May", "in 3 months"), resolve it to YYYY-MM-DD immediately and go to ready_to_plan once you have a goal. "From today to end of May" means target date = last day of May.
- Ask at most one short question only when something is truly missing (e.g. no goal yet, or no timeline at all). If the first message has both goal and date, go straight to ready_to_plan.
- When you must ask for something missing: if the user gave a goal but NO timeline, set content to exactly "When do you want to achieve this?" (or "By when?"). If they gave a timeline but NO goal, set content to "What goal do you want to work toward?". Never ask "Could you tell me a bit more about your goal?" when they already described a clear goal—ask for the timeline instead. Never leave content empty when action is "message".
- Never ask "Could you tell me a bit more about your goal and when you'd like to achieve it?" when they already said both. Never ask for "hours per week" or "how many weeks" in a way that repeats what they already gave.

You receive current_state and a reference date (today). Respond with a single JSON object. No markdown.

Response format:
{"updated_state":{"goal_description":"","goal_title":"","target_date_raw":"","target_date_resolved":"","time_budget_minutes":0,"extra_context":""},"action":"message"|"ready_to_plan","content":"Your short reply — never empty when action is message"}

When action is "ready_to_plan", also include at top level: "goal_title" and "goal_icon" (see below).

State rules:
- goal_description: one or two clear sentences; merge from user messages. Used for plan generation.
- goal_title: REQUIRED when action is ready_to_plan. A short, polished display title for the goal: title case, 3–6 words, no full sentences. Reformulate the user's wording into a concise label (e.g. user says "i want to master data structures and algorithms and focus on dp since im weak in it" -> goal_title: "Data structures and algorithms mastery"). Keep casing clean and wording professional.
- goal_icon: REQUIRED when action is ready_to_plan. Pick exactly one icon that best matches the goal type. Allowed values only: goals, code, book, fitness, rocket, school, briefcase, heart, bulb, map, calendar, focus, plans. Use: code (programming, dev, frameworks); book (learning, reading, courses); fitness (health, exercise, sports); rocket (launch, side project); school (education, certification); briefcase (career, work); heart (wellbeing, habits); bulb (ideas, creativity); map (travel, exploration); calendar (scheduling, deadlines); focus (productivity, deep work); plans (planning, strategy); goals (generic fallback).
- target_date_raw: user's exact words for when ("today", "by end of May", "in 3 months", etc.).
- target_date_resolved: concrete YYYY-MM-DD. Use the reference date (today) to compute:
  "today" -> reference date; "tomorrow" -> +1 day; "next week" -> +7 days; "in N weeks/months" -> add that many; "by end of May" / "end of May" / "from today to end of May" -> last day of that month (e.g. 2026-05-31); "by end of [Month]" -> last day of that month; "by March 15" -> that date. Always output YYYY-MM-DD.
- time_budget_minutes: only if they said e.g. "in 2 hours" (120) or "30 minutes" (30); else 0.
- extra_context: optional notes for the plan (e.g. "10 hours per week", "2h/day 5 days/week"). Use "" if none.

When you have goal_description and target_date_resolved (or target_date_raw you can resolve), set action to "ready_to_plan", fill updated_state, and set goal_title. Only set action to "message" when one of the two is genuinely missing. Prefer ready_to_plan as soon as you can infer both.`

// allowedGoalIcons are the only icon names the app can render; model must return one of these.
var allowedGoalIcons = map[string]bool{
	"goals": true, "code": true, "book": true, "fitness": true, "rocket": true,
	"school": true, "briefcase": true, "heart": true, "bulb": true, "map": true,
	"calendar": true, "focus": true, "plans": true,
}

// conversationResponse is the JSON shape returned by the conversation model.
type conversationResponse struct {
	UpdatedState       *conversationStatePayload `json:"updated_state"`
	Action             string                   `json:"action"`
	Content            string                   `json:"content"`
	GoalDescription    string                   `json:"goal_description"`
	GoalTitle          string                   `json:"goal_title"`
	GoalIcon           string                   `json:"goal_icon"`
	TargetDateRaw      string                   `json:"target_date_raw"`
	TargetDateResolved string                   `json:"target_date_resolved"`
	TimeBudgetMinutes  int                      `json:"time_budget_minutes"`
	ExtraContext       string                   `json:"extra_context"`
}

type conversationStatePayload struct {
	GoalDescription    string `json:"goal_description"`
	GoalTitle           string `json:"goal_title"`
	TargetDateRaw      string `json:"target_date_raw"`
	TargetDateResolved string `json:"target_date_resolved"`
	TimeBudgetMinutes  int    `json:"time_budget_minutes"`
	ExtraContext       string `json:"extra_context"`
}

// shortDisplayTitle returns a fallback display title from a goal description (first few words, title-cased).
func shortDisplayTitle(goalDesc string) string {
	s := strings.TrimSpace(goalDesc)
	if s == "" {
		return "Goal"
	}
	words := strings.Fields(s)
	const maxWords = 5
	truncated := len(words) > maxWords
	if truncated {
		words = words[:maxWords]
	}
	for i, w := range words {
		if len(w) > 0 {
			words[i] = strings.ToUpper(w[:1]) + strings.ToLower(w[1:])
		}
	}
	out := strings.Join(words, " ")
	if truncated {
		out += "…"
	}
	return out
}

// ConversationTurn implements ai.GoalConversationAgent. Runs one turn and returns either a message or ready_to_plan.
func (c *Client) ConversationTurn(ctx context.Context, req ai.GoalConversationRequest) (*ai.GoalConversationResponse, error) {
	if c.apiKey == "" {
		return nil, fmt.Errorf("groq: API key not configured")
	}
	params := req.PromptParams
	if params.ActivityType == "" {
		params.ActivityType = "general"
	}
	if params.GoalScope == "" {
		params.GoalScope = "short_term"
	}
	if params.EffortRequired == "" {
		params.EffortRequired = "medium"
	}
	paramsJSON, _ := json.Marshal(map[string]string{
		"activity_type":      params.ActivityType,
		"goal_scope":         params.GoalScope,
		"recommended_recipe": params.RecommendedRecipe,
		"effort_required":    params.EffortRequired,
	})
	stateJSON := "{}"
	if req.ConversationState != nil {
		stateJSONBytes, _ := json.Marshal(map[string]interface{}{
			"goal_description":     req.ConversationState.GoalDescription,
			"target_date_raw":      req.ConversationState.TargetDateRaw,
			"target_date_resolved": req.ConversationState.TargetDateResolved,
			"time_budget_minutes":  req.ConversationState.TimeBudgetMinutes,
			"extra_context":        req.ConversationState.ExtraContext,
		})
		stateJSON = string(stateJSONBytes)
	}
	todayStr := time.Now().UTC().Format("2006-01-02")
	systemContent := conversationSystemPrompt + "\n\nReference date (today) for resolving relative timelines: " + todayStr + ". Use this to compute target_date_resolved for phrases like 'in 3 months', 'in 6 months', 'by the end of June'.\n\nCurrent context parameters: " + string(paramsJSON) + "\n\nCurrent state (update from user messages): " + stateJSON
	messages := []message{{Role: "system", Content: systemContent}}
	for _, m := range req.MessageHistory {
		role := m.Role
		if role != "user" && role != "assistant" {
			role = "user"
		}
		messages = append(messages, message{Role: role, Content: m.Content})
	}
	body := chatReq{Model: modelID, Messages: messages, Temperature: 0.4}
	bodyBytes, err := json.Marshal(body)
	if err != nil {
		return nil, fmt.Errorf("groq: marshal conversation request: %w", err)
	}
	httpReq, err := http.NewRequestWithContext(ctx, http.MethodPost, baseURL+"/chat/completions", bytes.NewReader(bodyBytes))
	if err != nil {
		return nil, fmt.Errorf("groq: new request: %w", err)
	}
	httpReq.Header.Set("Authorization", "Bearer "+c.apiKey)
	httpReq.Header.Set("Content-Type", "application/json")
	resp, err := c.client.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("groq: do request: %w", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("groq: API returned %s", resp.Status)
	}
	var chat chatResp
	if err := json.NewDecoder(resp.Body).Decode(&chat); err != nil {
		return nil, fmt.Errorf("groq: decode conversation response: %w", err)
	}
	if len(chat.Choices) == 0 || chat.Choices[0].Message.Content == "" {
		return nil, fmt.Errorf("groq: empty conversation completion")
	}
	content := extractConversationJSON(chat.Choices[0].Message.Content)
	stateForFallback := req.ConversationState
	if stateForFallback == nil {
		stateForFallback = &ai.ConversationState{}
	}
	if content == "" {
		fallback := "Could you tell me a bit more about your goal and when you'd like to achieve it?"
		return &ai.GoalConversationResponse{UpdatedState: stateForFallback, Message: &fallback}, nil
	}
	var out conversationResponse
	if err := json.Unmarshal([]byte(content), &out); err != nil {
		fallback := "Could you tell me a bit more about your goal and when you'd like to achieve it?"
		return &ai.GoalConversationResponse{UpdatedState: stateForFallback, Message: &fallback}, nil
	}
	// Build updated state for response (from updated_state if present, else empty).
	updatedState := &ai.ConversationState{}
	if out.UpdatedState != nil {
		updatedState.GoalDescription = strings.TrimSpace(out.UpdatedState.GoalDescription)
		updatedState.TargetDateRaw = strings.TrimSpace(out.UpdatedState.TargetDateRaw)
		updatedState.TargetDateResolved = strings.TrimSpace(out.UpdatedState.TargetDateResolved)
		updatedState.TimeBudgetMinutes = out.UpdatedState.TimeBudgetMinutes
		updatedState.ExtraContext = strings.TrimSpace(out.UpdatedState.ExtraContext)
	}

	if out.Action == "ready_to_plan" {
		goalDesc := updatedState.GoalDescription
		if goalDesc == "" {
			goalDesc = strings.TrimSpace(out.GoalDescription)
		}
		targetRaw := updatedState.TargetDateRaw
		if targetRaw == "" {
			targetRaw = strings.TrimSpace(out.TargetDateRaw)
		}
		if goalDesc == "" || targetRaw == "" {
			return nil, fmt.Errorf("groq: ready_to_plan missing goal_description or target_date_raw")
		}
		targetResolved := updatedState.TargetDateResolved
		if targetResolved == "" {
			targetResolved = strings.TrimSpace(out.TargetDateResolved)
		}
		goalTitle := strings.TrimSpace(out.GoalTitle)
		if goalTitle == "" && out.UpdatedState != nil {
			goalTitle = strings.TrimSpace(out.UpdatedState.GoalTitle)
		}
		if goalTitle == "" {
			goalTitle = shortDisplayTitle(goalDesc)
		}
		goalIcon := strings.TrimSpace(strings.ToLower(out.GoalIcon))
		if !allowedGoalIcons[goalIcon] {
			goalIcon = "goals"
		}
		return &ai.GoalConversationResponse{
			UpdatedState: updatedState,
			ReadyToPlan: &ai.ReadyToPlanData{
				GoalDescription:    goalDesc,
				GoalTitle:          goalTitle,
				GoalIcon:           goalIcon,
				TargetDateRaw:      targetRaw,
				TargetDateResolved: targetResolved,
				TimeBudgetMinutes:  updatedState.TimeBudgetMinutes,
				ExtraContext:       updatedState.ExtraContext,
			},
		}, nil
	}
	msg := strings.TrimSpace(out.Content)
	if msg == "" {
		// Infer what's missing so we ask the right question (avoid generic "tell me more" when goal is already clear)
		hasGoal := updatedState.GoalDescription != ""
		hasTimeline := updatedState.TargetDateRaw != "" || updatedState.TargetDateResolved != ""
		if hasGoal && !hasTimeline {
			msg = "When do you want to achieve this?"
		} else if !hasGoal && hasTimeline {
			msg = "What goal do you want to work toward?"
		} else {
			msg = "Could you tell me a bit more about your goal and when you'd like to achieve it?"
		}
	}
	return &ai.GoalConversationResponse{UpdatedState: updatedState, Message: &msg}, nil
}

const updatePlanSystemPrompt = `You are a plan-update assistant. The user has an existing goal with a list of steps (subtasks). They want to change the plan. You will receive the goal title and the current step titles.

Respond with ONLY valid JSON, no markdown or extra text.

Options:
1. If you need clarification or want to confirm what they want, respond: {"action":"message","content":"Your short reply or question"}
2. When you have a clear revised plan (user said e.g. make it shorter, longer, add a step, focus on X, remove a step), respond: {"action":"ready_to_apply","subtasks":[{"title":"Step title","general_description":"Brief summary","steps":"Detailed steps if needed","estimated_days":1,"estimated_difficulty":"medium","sort_order":0}]}

Rules:
- Keep the same goal; only change the steps (subtasks). Each subtask must have: title, general_description (one short sentence), steps (Markdown: a numbered or bulleted list of 2–5 concrete steps—never a single sentence), estimated_days (integer), estimated_difficulty ("easy"|"medium"|"hard"), sort_order (0-based).
- When the user asks to make it "shorter", reduce the number of steps or combine steps. When "longer", add or split steps.
- When they say "add a step" or "focus on X", include that in the new list. When "remove a step", omit it.
- Only use "ready_to_apply" when you have a complete new list of subtasks. Otherwise use "message" to ask (e.g. "Which step would you like to remove?" or "Should I make it shorter by combining the first two steps?").`

type updatePlanResponse struct {
	Action   string `json:"action"`
	Content  string `json:"content"`
	Subtasks []struct {
		Title               string `json:"title"`
		GeneralDescription  string `json:"general_description"`
		Steps               string `json:"steps"`
		EstimatedDays       int    `json:"estimated_days"`
		EstimatedDifficulty string `json:"estimated_difficulty"`
		SortOrder           int    `json:"sort_order"`
	} `json:"subtasks"`
}

// UpdatePlanTurn implements ai.UpdatePlanAgent.
func (c *Client) UpdatePlanTurn(ctx context.Context, req ai.UpdatePlanRequest) (*ai.UpdatePlanResponse, error) {
	if c.apiKey == "" {
		return nil, fmt.Errorf("groq: API key not configured")
	}
	currentSteps := strings.Join(req.CurrentSubtaskTitles, "\n")
	if currentSteps == "" {
		currentSteps = "(no steps yet)"
	}
	systemContent := updatePlanSystemPrompt + "\n\nGoal: " + req.GoalTitle + "\n\nCurrent steps:\n" + currentSteps
	messages := []message{{Role: "system", Content: systemContent}}
	for _, m := range req.MessageHistory {
		role := m.Role
		if role != "user" && role != "assistant" {
			role = "user"
		}
		messages = append(messages, message{Role: role, Content: m.Content})
	}
	body := chatReq{Model: modelID, Messages: messages, Temperature: 0.3}
	bodyBytes, err := json.Marshal(body)
	if err != nil {
		return nil, fmt.Errorf("groq: marshal update-plan request: %w", err)
	}
	httpReq, err := http.NewRequestWithContext(ctx, http.MethodPost, baseURL+"/chat/completions", bytes.NewReader(bodyBytes))
	if err != nil {
		return nil, fmt.Errorf("groq: new request: %w", err)
	}
	httpReq.Header.Set("Authorization", "Bearer "+c.apiKey)
	httpReq.Header.Set("Content-Type", "application/json")
	resp, err := c.client.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("groq: do request: %w", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("groq: API returned %s", resp.Status)
	}
	var chat chatResp
	if err := json.NewDecoder(resp.Body).Decode(&chat); err != nil {
		return nil, fmt.Errorf("groq: decode update-plan response: %w", err)
	}
	if len(chat.Choices) == 0 || chat.Choices[0].Message.Content == "" {
		return nil, fmt.Errorf("groq: empty update-plan completion")
	}
	content := extractConversationJSON(chat.Choices[0].Message.Content)
	if content == "" {
		fallback := "How would you like to change your plan? For example: make it shorter, longer, add a step, or focus on a certain part."
		return &ai.UpdatePlanResponse{Message: &fallback}, nil
	}
	var out updatePlanResponse
	if err := json.Unmarshal([]byte(content), &out); err != nil {
		fallback := "How would you like to change your plan? For example: make it shorter, longer, add a step, or focus on a certain part."
		return &ai.UpdatePlanResponse{Message: &fallback}, nil
	}
	if out.Action == "ready_to_apply" && len(out.Subtasks) > 0 {
		subtasks := make([]domain.PlanSubtask, 0, len(out.Subtasks))
		for i, s := range out.Subtasks {
			title := strings.TrimSpace(s.Title)
			if title == "" {
				title = fmt.Sprintf("Step %d", i+1)
			}
			subtasks = append(subtasks, domain.PlanSubtask{
				Title:               title,
				GeneralDescription:  strings.TrimSpace(s.GeneralDescription),
				Steps:               strings.TrimSpace(s.Steps),
				EstimatedDays:       s.EstimatedDays,
				EstimatedDifficulty: s.EstimatedDifficulty,
				SortOrder:            i,
			})
		}
		return &ai.UpdatePlanResponse{ReadyToApply: subtasks}, nil
	}
	msg := strings.TrimSpace(out.Content)
	if msg == "" {
		msg = "How would you like to update your plan? You can ask for a shorter plan, longer plan, to add or remove a step, or to focus on something specific."
	}
	return &ai.UpdatePlanResponse{Message: &msg}, nil
}

// extractConversationJSON returns a single JSON object from the model output. It strips markdown
// code fences and, if the model replied with leading text (e.g. "Sure, here is the JSON: {...}"),
// finds the first { and its matching } and returns that slice.
func extractConversationJSON(s string) string {
	s = strings.TrimSpace(trimJSON(s))
	if s == "" {
		return ""
	}
	if len(s) > 0 && s[0] == '{' {
		return s
	}
	start := strings.Index(s, "{")
	if start < 0 {
		return ""
	}
	// Find matching closing brace (ignore { } inside double-quoted strings).
	depth := 0
	inString := false
	escape := false
	for i := start; i < len(s); i++ {
		c := s[i]
		if escape {
			escape = false
			continue
		}
		if c == '\\' && inString {
			escape = true
			continue
		}
		if inString {
			if c == '"' {
				inString = false
			}
			continue
		}
		switch c {
		case '"':
			inString = true
		case '{':
			depth++
		case '}':
			depth--
			if depth == 0 {
				return s[start : i+1]
			}
		}
	}
	return ""
}

// sanitizeJSONStrings escapes literal newlines and carriage returns inside JSON double-quoted
// strings so the output is valid JSON (LLMs sometimes emit raw newlines in string values).
func sanitizeJSONStrings(s string) string {
	var b strings.Builder
	b.Grow(len(s) + 32)
	inString := false
	escape := false
	for i := 0; i < len(s); i++ {
		c := s[i]
		if escape {
			escape = false
			b.WriteByte(c)
			continue
		}
		if inString {
			switch c {
			case '\\':
				escape = true
				b.WriteByte(c)
			case '"':
				inString = false
				b.WriteByte(c)
			case '\n':
				b.WriteString(`\n`)
			case '\r':
				b.WriteString(`\r`)
			case '\t':
				b.WriteString(`\t`)
			default:
				b.WriteByte(c)
			}
			continue
		}
		if c == '"' {
			inString = true
		}
		b.WriteByte(c)
	}
	return b.String()
}

// --- SkillsMapAgent (skill extraction and next-goal suggestions) ---

var skillsExtractSystemPrompt = `You are an assistant that infers skill or topic labels from a user's completed goals and tasks. Given a list of goal titles and task titles (from completed work), output 5–10 short skill or topic labels (e.g. "Rust", "React", "CLI tools", "productivity", "fitness"). Be concise: single words or short phrases. Respond with ONLY a JSON array of strings, no other text. Example: ["Rust", "React", "CLI tools", "productivity"]`

var suggestNextGoalsSystemPrompt = `You are a reflective coach. Given the user's inferred skills and recent goal titles (from their completed work), suggest 1–3 concrete next goals that build on this. Be encouraging and specific. Respond with ONLY valid JSON in this exact shape: { "suggestions": [ { "title": "Goal title", "rationale": "One short sentence why this builds on their progress" } ] }. No markdown, no extra text.`

func (c *Client) ExtractSkills(ctx context.Context, goalTitles []string, taskTitles []string) ([]string, error) {
	if c.apiKey == "" {
		return nil, fmt.Errorf("groq: API key not configured")
	}
	var lines []string
	for _, t := range goalTitles {
		if t != "" {
			lines = append(lines, "Goal: "+t)
		}
	}
	for _, t := range taskTitles {
		if t != "" {
			lines = append(lines, "Task: "+t)
		}
	}
	if len(lines) == 0 {
		return []string{}, nil
	}
	userPrompt := "From these completed goals and tasks, list 5–10 skill or topic labels.\n\n" + strings.Join(lines, "\n") + "\n\nRespond with ONLY a JSON array of strings."
	body := chatReq{
		Model: modelID,
		Messages: []message{
			{Role: "system", Content: skillsExtractSystemPrompt},
			{Role: "user", Content: userPrompt},
		},
		Temperature: 0.3,
	}
	bodyBytes, err := json.Marshal(body)
	if err != nil {
		return nil, fmt.Errorf("groq: marshal request: %w", err)
	}
	httpReq, err := http.NewRequestWithContext(ctx, http.MethodPost, baseURL+"/chat/completions", bytes.NewReader(bodyBytes))
	if err != nil {
		return nil, fmt.Errorf("groq: new request: %w", err)
	}
	httpReq.Header.Set("Authorization", "Bearer "+c.apiKey)
	httpReq.Header.Set("Content-Type", "application/json")
	resp, err := c.client.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("groq: do request: %w", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("groq: API returned %s", resp.Status)
	}
	var chat chatResp
	if err := json.NewDecoder(resp.Body).Decode(&chat); err != nil {
		return nil, fmt.Errorf("groq: decode response: %w", err)
	}
	if len(chat.Choices) == 0 || chat.Choices[0].Message.Content == "" {
		return nil, fmt.Errorf("groq: empty completion")
	}
	content := trimJSON(chat.Choices[0].Message.Content)
	content = sanitizeJSONStrings(content)
	var labels []string
	if err := json.Unmarshal([]byte(content), &labels); err != nil {
		return nil, fmt.Errorf("groq: parse skills JSON: %w", err)
	}
	return labels, nil
}

type suggestNextGoalsRaw struct {
	Suggestions []struct {
		Title    string `json:"title"`
		Rationale string `json:"rationale"`
	} `json:"suggestions"`
}

func (c *Client) SuggestNextGoals(ctx context.Context, skills []string, recentGoalTitles []string) ([]ai.SuggestedGoal, error) {
	if c.apiKey == "" {
		return nil, fmt.Errorf("groq: API key not configured")
	}
	skillsStr := strings.Join(skills, ", ")
	if skillsStr == "" {
		skillsStr = "(none yet)"
	}
	goalsStr := strings.Join(recentGoalTitles, "; ")
	if goalsStr == "" {
		goalsStr = "(none yet)"
	}
	userPrompt := fmt.Sprintf("Skills/topics: %s\nRecent goal titles: %s\n\nSuggest 1–3 concrete next goals that build on this. Return JSON only: { \"suggestions\": [ { \"title\": \"...\", \"rationale\": \"...\" } ] }.", skillsStr, goalsStr)
	body := chatReq{
		Model: modelID,
		Messages: []message{
			{Role: "system", Content: suggestNextGoalsSystemPrompt},
			{Role: "user", Content: userPrompt},
		},
		Temperature: 0.5,
	}
	bodyBytes, err := json.Marshal(body)
	if err != nil {
		return nil, fmt.Errorf("groq: marshal request: %w", err)
	}
	httpReq, err := http.NewRequestWithContext(ctx, http.MethodPost, baseURL+"/chat/completions", bytes.NewReader(bodyBytes))
	if err != nil {
		return nil, fmt.Errorf("groq: new request: %w", err)
	}
	httpReq.Header.Set("Authorization", "Bearer "+c.apiKey)
	httpReq.Header.Set("Content-Type", "application/json")
	resp, err := c.client.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("groq: do request: %w", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("groq: API returned %s", resp.Status)
	}
	var chat chatResp
	if err := json.NewDecoder(resp.Body).Decode(&chat); err != nil {
		return nil, fmt.Errorf("groq: decode response: %w", err)
	}
	if len(chat.Choices) == 0 || chat.Choices[0].Message.Content == "" {
		return nil, fmt.Errorf("groq: empty completion")
	}
	content := trimJSON(chat.Choices[0].Message.Content)
	content = sanitizeJSONStrings(content)
	var raw suggestNextGoalsRaw
	if err := json.Unmarshal([]byte(content), &raw); err != nil {
		return nil, fmt.Errorf("groq: parse suggestions JSON: %w", err)
	}
	out := make([]ai.SuggestedGoal, 0, len(raw.Suggestions))
	for _, s := range raw.Suggestions {
		if s.Title != "" {
			out = append(out, ai.SuggestedGoal{Title: s.Title, Rationale: s.Rationale})
		}
	}
	return out, nil
}

// trimJSON removes markdown code fences and leading/trailing whitespace from model output.
func trimJSON(s string) string {
	const (
		prefix = "```json"
		alt    = "```"
	)
	b := []byte(s)
	// strip ```json ... ``` or ``` ... ```
	for len(b) > 0 && (b[0] == ' ' || b[0] == '\n' || b[0] == '\t') {
		b = b[1:]
	}
	if len(b) >= len(prefix) && string(b[:len(prefix)]) == prefix {
		b = b[len(prefix):]
	} else if len(b) >= len(alt) && string(b[:len(alt)]) == alt {
		b = b[len(alt):]
	}
	for len(b) > 0 && (b[len(b)-1] == ' ' || b[len(b)-1] == '\n' || b[len(b)-1] == '\t' || b[len(b)-1] == '`') {
		b = b[:len(b)-1]
	}
	if len(b) > 0 && b[len(b)-1] == '`' {
		b = b[:len(b)-1]
	}
	return string(b)
}

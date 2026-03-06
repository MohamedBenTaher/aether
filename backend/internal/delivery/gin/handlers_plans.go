package gin

import (
	"net/http"
	"strings"
	"time"

	"aether/backend/internal/date"
	"aether/backend/internal/domain"
	"aether/backend/internal/usecase"
	"aether/backend/pkg/ai"
	"github.com/gin-gonic/gin"
)

// PlanHandlers ...
type PlanHandlers struct {
	uc *usecase.PlanUseCase
}

// NewPlanHandlers ...
func NewPlanHandlers(uc *usecase.PlanUseCase) *PlanHandlers {
	return &PlanHandlers{uc: uc}
}

func planToJSON(p *domain.Plan, includeSubtasks bool) gin.H {
	milestones := make([]gin.H, 0, len(p.Milestones))
	for _, m := range p.Milestones {
		milestones = append(milestones, gin.H{"id": m.ID, "title": m.Title, "order": m.SortOrder})
	}
	out := gin.H{
		"id":                  p.ID,
		"summary":             p.Summary,
		"frequency":           p.Frequency,
		"duration_days":       p.DurationDays,
		"total_tasks":         p.TotalTasks,
		"explainability_text": p.ExplainabilityText,
		"milestones":          milestones,
		"created_at":          p.CreatedAt,
	}
	if includeSubtasks && len(p.Subtasks) > 0 {
		subtasks := make([]gin.H, 0, len(p.Subtasks))
		for _, s := range p.Subtasks {
			h := gin.H{
				"title":                s.Title,
				"general_description": s.GeneralDescription,
				"steps":                s.Steps,
				"estimated_days":       s.EstimatedDays,
				"sort_order":           s.SortOrder,
			}
			if s.EstimatedDurationMinutes > 0 {
				h["estimated_duration_minutes"] = s.EstimatedDurationMinutes
			}
			subtasks = append(subtasks, h)
		}
		out["subtasks"] = subtasks
	}
	return out
}

// GetByID GET /plans/:id
func (h *PlanHandlers) GetByID(c *gin.Context) {
	id := c.Param("id")
	p, err := h.uc.GetByID(id)
	if err != nil {
		respondErr(c, err)
		return
	}
	c.JSON(http.StatusOK, planToJSON(p, false))
}

// generatePlanBody is the request body for POST /plans/generate.
// target_date can be YYYY-MM-DD or natural language. If target_date_resolved (YYYY-MM-DD) is provided, it is used directly and target_date is not parsed.
type generatePlanBody struct {
	GoalDescription    string                   `json:"goal_description" binding:"required"`
	TargetDate         string                   `json:"target_date" binding:"required"`
	TargetDateResolved string                   `json:"target_date_resolved"` // optional; when set (YYYY-MM-DD), used directly so we never fail on parsing
	SkillLevel         string                   `json:"skill_level"`
	TimeBudgetMinutes  int                      `json:"time_budget_minutes"`
	MessageHistory     []usecasePlanChatMessage `json:"message_history"`
	PromptParams       usecasePlanPromptParams  `json:"prompt_params"`
}

type usecasePlanChatMessage struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

type usecasePlanPromptParams struct {
	ActivityType      string `json:"activity_type"`
	GoalScope         string `json:"goal_scope"`
	RecommendedRecipe string `json:"recommended_recipe"`
	EffortRequired    string `json:"effort_required"`
}

// Generate POST /plans/generate — generates a plan from the user prompt using AI.
func (h *PlanHandlers) Generate(c *gin.Context) {
	var body generatePlanBody
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "goal_description and target_date are required"})
		return
	}
	now := time.Now().UTC()
	var targetDate time.Time
	var timeBudget int
	if body.TargetDateResolved != "" {
		// Use LLM-resolved date directly (e.g. from conversation state) so we never fail on "end of the month" etc.
		if t, err := time.Parse("2006-01-02", strings.TrimSpace(body.TargetDateResolved)); err == nil {
			targetDate = t.UTC().Truncate(24 * time.Hour)
		} else {
			// Fallback to parsing target_date
			targetDate, timeBudget, err = date.ResolveWithBudget(body.TargetDate, now)
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}
		}
	} else {
		var err error
		targetDate, timeBudget, err = date.ResolveWithBudget(body.TargetDate, now)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
	}
	if body.TimeBudgetMinutes > 0 && timeBudget == 0 {
		timeBudget = body.TimeBudgetMinutes
	}
	history := make([]ai.ChatMessage, 0, len(body.MessageHistory))
	for _, m := range body.MessageHistory {
		history = append(history, ai.ChatMessage{Role: m.Role, Content: m.Content})
	}
	req := usecase.GeneratePlanRequest{
		GoalDescription:   body.GoalDescription,
		TargetDate:        targetDate,
		SkillLevel:        body.SkillLevel,
		TargetDateRaw:     body.TargetDate,
		TimeBudgetMinutes: timeBudget,
		MessageHistory:    history,
		PromptParams: ai.PlanPromptParams{
			ActivityType:      body.PromptParams.ActivityType,
			GoalScope:         body.PromptParams.GoalScope,
			RecommendedRecipe: body.PromptParams.RecommendedRecipe,
			EffortRequired:     body.PromptParams.EffortRequired,
		},
	}
	plan, err := h.uc.GeneratePlan(c.Request.Context(), req)
	if err != nil {
		respondErr(c, err)
		return
	}
	out := planToJSON(plan, true)
	out["target_date_resolved"] = targetDate.Format("2006-01-02")
	if timeBudget > 0 {
		out["time_budget_minutes"] = timeBudget
	}
	c.JSON(http.StatusCreated, out)
}

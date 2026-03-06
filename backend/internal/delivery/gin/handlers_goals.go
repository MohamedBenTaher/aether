package gin

import (
	"net/http"
	"time"

	"aether/backend/internal/date"
	"aether/backend/internal/domain"
	"aether/backend/internal/usecase"
	"aether/backend/pkg/ai"
	"github.com/gin-gonic/gin"
)

// GoalHandlers ...
type GoalHandlers struct {
	uc        *usecase.GoalUseCase
	planUC    *usecase.PlanUseCase
	convUC    *usecase.GoalConversationUseCase
}

// NewGoalHandlers ...
func NewGoalHandlers(uc *usecase.GoalUseCase, planUC *usecase.PlanUseCase, convUC *usecase.GoalConversationUseCase) *GoalHandlers {
	return &GoalHandlers{uc: uc, planUC: planUC, convUC: convUC}
}

type createGoalReq struct {
	Title       string  `json:"title" binding:"required"`
	Description string  `json:"description"`
	TargetDate  string  `json:"target_date" binding:"required"`
	PlanID      *string `json:"plan_id"`
	Icon        string  `json:"icon"` // icon name from app library; empty = default
}

type updateGoalReq struct {
	Title       *string `json:"title"`
	Description *string `json:"description"`
	TargetDate  *string `json:"target_date"`
	Status      *string `json:"status"`
	Icon        *string `json:"icon"`
}

// conversationBody is the request for POST /goals/conversation (LLM-driven add-goal chat).
type conversationBody struct {
	MessageHistory     []struct {
		Role    string `json:"role"`
		Content string `json:"content"`
	} `json:"message_history"`
	ConversationState *struct {
		GoalDescription    string `json:"goal_description"`
		TargetDateRaw      string `json:"target_date_raw"`
		TargetDateResolved string `json:"target_date_resolved"`
		TimeBudgetMinutes  int    `json:"time_budget_minutes"`
		ExtraContext       string `json:"extra_context"`
	} `json:"conversation_state"`
	PromptParams struct {
		ActivityType      string `json:"activity_type"`
		GoalScope         string `json:"goal_scope"`
		RecommendedRecipe string `json:"recommended_recipe"`
		EffortRequired    string `json:"effort_required"`
	} `json:"prompt_params"`
}

func goalToJSON(g *domain.Goal) gin.H {
	out := gin.H{
		"id":          g.ID,
		"user_id":     g.UserID,
		"title":       g.Title,
		"target_date": g.TargetDate,
		"status":      g.Status,
		"plan_id":     g.PlanID,
		"created_at":  g.CreatedAt,
		"updated_at":  g.UpdatedAt,
	}
	if g.TitleFull != "" {
		out["title_full"] = g.TitleFull
	}
	if g.Description != "" {
		out["description"] = g.Description
	}
	if g.Icon != "" {
		out["icon"] = g.Icon
	}
	return out
}

// List GET /goals
func (h *GoalHandlers) List(c *gin.Context) {
	userID := GetUserID(c)
	goals, err := h.uc.ListByUser(userID)
	if err != nil {
		respondErr(c, err)
		return
	}
	list := make([]gin.H, 0, len(goals))
	for _, g := range goals {
		list = append(list, goalToJSON(g))
	}
	c.JSON(http.StatusOK, gin.H{"goals": list})
}

// Create POST /goals — target_date can be YYYY-MM-DD or natural language (today, next week, etc.)
func (h *GoalHandlers) Create(c *gin.Context) {
	userID := GetUserID(c)
	var req createGoalReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request: title and target_date are required"})
		return
	}
	resolved, err := date.Resolve(req.TargetDate, time.Now().UTC())
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	targetDateStr := resolved.Format("2006-01-02")
	planID := ""
	if req.PlanID != nil {
		planID = *req.PlanID
	}
	g, err := h.uc.Create(usecase.CreateGoalInput{
		UserID:      userID,
		Title:       req.Title,
		Description: req.Description,
		TargetDate:  targetDateStr,
		PlanID:      planID,
		Icon:        req.Icon,
	})
	if err != nil {
		respondErr(c, err)
		return
	}
	c.JSON(http.StatusCreated, goalToJSON(g))
}

// GetByID GET /goals/:id
func (h *GoalHandlers) GetByID(c *gin.Context) {
	userID := GetUserID(c)
	id := c.Param("id")
	g, err := h.uc.GetByID(id, userID)
	if err != nil {
		respondErr(c, err)
		return
	}
	c.JSON(http.StatusOK, goalToJSON(g))
}

// Update PATCH /goals/:id
func (h *GoalHandlers) Update(c *gin.Context) {
	userID := GetUserID(c)
	id := c.Param("id")
	var req updateGoalReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request"})
		return
	}
	g, err := h.uc.Update(id, userID, usecase.UpdateGoalInput{
		Title:       req.Title,
		Description: req.Description,
		TargetDate:  req.TargetDate,
		Status:      req.Status,
		Icon:        req.Icon,
	})
	if err != nil {
		respondErr(c, err)
		return
	}
	c.JSON(http.StatusOK, goalToJSON(g))
}

// deleteGoalReq is the optional body for DELETE /goals/:id (soft delete with reason).
type deleteGoalReq struct {
	DeletionReason      string `json:"deletion_reason"`
	DeletionReasonOther string `json:"deletion_reason_other"`
}

// Delete DELETE /goals/:id — soft delete. Optional body: { deletion_reason?, deletion_reason_other? }.
func (h *GoalHandlers) Delete(c *gin.Context) {
	userID := GetUserID(c)
	id := c.Param("id")
	reason := ""
	reasonOther := ""
	if c.Request.Body != nil && c.Request.ContentLength > 0 {
		var req deleteGoalReq
		_ = c.ShouldBindJSON(&req)
		reason = req.DeletionReason
		reasonOther = req.DeletionReasonOther
	}
	if err := h.uc.Delete(id, userID, reason, reasonOther); err != nil {
		respondErr(c, err)
		return
	}
	c.Status(http.StatusNoContent)
}

type replanReq struct {
	SubtaskTitle string `json:"subtask_title" binding:"required"`
}

// Replan POST /goals/:id/replan — restructure plan to be less strenuous after user found a task too difficult.
func (h *GoalHandlers) Replan(c *gin.Context) {
	userID := GetUserID(c)
	goalID := c.Param("id")
	if goalID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "goal id required"})
		return
	}
	var req replanReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "subtask_title is required"})
		return
	}
	goal, err := h.planUC.Replan(c.Request.Context(), usecase.ReplanRequest{
		GoalID:                goalID,
		UserID:                userID,
		TooDifficultTaskTitle: req.SubtaskTitle,
	})
	if err != nil {
		respondErr(c, err)
		return
	}
	c.JSON(http.StatusOK, goalToJSON(goal))
}

// Conversation POST /goals/conversation — one turn of the LLM-driven add-goal conversation.
// Body: message_history (array of {role, content}), optional prompt_params.
// Returns either { type: "message", content } or { type: "ready_to_plan", goal_description, target_date_raw, time_budget_minutes, extra_context }.
func (h *GoalHandlers) Conversation(c *gin.Context) {
	if h.convUC == nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "conversation not configured"})
		return
	}
	var body conversationBody
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "message_history is required"})
		return
	}
	history := make([]ai.ChatMessage, 0, len(body.MessageHistory))
	for _, m := range body.MessageHistory {
		history = append(history, ai.ChatMessage{Role: m.Role, Content: m.Content})
	}
	req := ai.GoalConversationRequest{
		MessageHistory: history,
		PromptParams: ai.PlanPromptParams{
			ActivityType:      body.PromptParams.ActivityType,
			GoalScope:         body.PromptParams.GoalScope,
			RecommendedRecipe: body.PromptParams.RecommendedRecipe,
			EffortRequired:     body.PromptParams.EffortRequired,
		},
	}
	if body.ConversationState != nil {
		req.ConversationState = &ai.ConversationState{
			GoalDescription:    body.ConversationState.GoalDescription,
			TargetDateRaw:      body.ConversationState.TargetDateRaw,
			TargetDateResolved: body.ConversationState.TargetDateResolved,
			TimeBudgetMinutes:  body.ConversationState.TimeBudgetMinutes,
			ExtraContext:       body.ConversationState.ExtraContext,
		}
	}
	resp, err := h.convUC.Turn(c.Request.Context(), req)
	if err != nil {
		respondErr(c, err)
		return
	}
	out := gin.H{}
	if resp.UpdatedState != nil {
		out["updated_state"] = gin.H{
			"goal_description":     resp.UpdatedState.GoalDescription,
			"target_date_raw":      resp.UpdatedState.TargetDateRaw,
			"target_date_resolved":  resp.UpdatedState.TargetDateResolved,
			"time_budget_minutes":  resp.UpdatedState.TimeBudgetMinutes,
			"extra_context":        resp.UpdatedState.ExtraContext,
		}
	}
	if resp.Message != nil {
		out["type"] = "message"
		out["content"] = *resp.Message
		c.JSON(http.StatusOK, out)
		return
	}
	if resp.ReadyToPlan != nil {
		out["type"] = "ready_to_plan"
		out["goal_description"] = resp.ReadyToPlan.GoalDescription
		out["goal_title"] = resp.ReadyToPlan.GoalTitle
		out["goal_icon"] = resp.ReadyToPlan.GoalIcon
		out["target_date_raw"] = resp.ReadyToPlan.TargetDateRaw
		out["target_date_resolved"] = resp.ReadyToPlan.TargetDateResolved
		out["time_budget_minutes"] = resp.ReadyToPlan.TimeBudgetMinutes
		out["extra_context"] = resp.ReadyToPlan.ExtraContext
		c.JSON(http.StatusOK, out)
		return
	}
	out["type"] = "message"
	out["content"] = "Could you tell me a bit more about your goal?"
	c.JSON(http.StatusOK, out)
}

// updatePlanBody is the request for POST /goals/:id/update-plan.
type updatePlanBody struct {
	MessageHistory []struct {
		Role    string `json:"role"`
		Content string `json:"content"`
	} `json:"message_history"`
}

// UpdatePlan POST /goals/:id/update-plan — one turn of the "update my plan" conversation. Returns { type: "message", content } or { type: "applied" }.
func (h *GoalHandlers) UpdatePlan(c *gin.Context) {
	userID := GetUserID(c)
	goalID := c.Param("id")
	if goalID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "goal id required"})
		return
	}
	var body updatePlanBody
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "message_history is required"})
		return
	}
	history := make([]ai.ChatMessage, 0, len(body.MessageHistory))
	for _, m := range body.MessageHistory {
		history = append(history, ai.ChatMessage{Role: m.Role, Content: m.Content})
	}
	resp, err := h.planUC.UpdatePlan(c.Request.Context(), usecase.UpdatePlanRequest{
		GoalID:         goalID,
		UserID:         userID,
		MessageHistory: history,
	})
	if err != nil {
		respondErr(c, err)
		return
	}
	if resp.Applied {
		c.JSON(http.StatusOK, gin.H{"type": "applied"})
		return
	}
	if resp.Message != nil {
		c.JSON(http.StatusOK, gin.H{"type": "message", "content": *resp.Message})
		return
	}
	c.JSON(http.StatusOK, gin.H{"type": "message", "content": "How would you like to update your plan?"})
}

package gin

import (
	"net/http"

	"aether/backend/internal/domain"
	"aether/backend/internal/usecase"
	"github.com/gin-gonic/gin"
)

// SubtaskHandlers ...
type SubtaskHandlers struct {
	uc *usecase.SubtaskUseCase
}

// NewSubtaskHandlers ...
func NewSubtaskHandlers(uc *usecase.SubtaskUseCase) *SubtaskHandlers {
	return &SubtaskHandlers{uc: uc}
}

type createSubtaskReq struct {
	Title                    string `json:"title" binding:"required"`
	GeneralDescription       string `json:"general_description"`
	Steps                    string `json:"steps"`
	Status                   string `json:"status"`
	EstimatedDays            int    `json:"estimated_days"`
	EstimatedDurationMinutes int    `json:"estimated_duration_minutes"`
	SortOrder                int    `json:"sort_order"`
	EstimatedDifficulty      string `json:"estimated_difficulty"`
	ScheduledDate            string `json:"scheduled_date"`
	ScheduledStartMinutes    *int   `json:"scheduled_start_minutes"`
}

type updateSubtaskReq struct {
	Title                    *string `json:"title"`
	GeneralDescription       *string `json:"general_description"`
	Steps                    *string `json:"steps"`
	Status                   *string `json:"status"`
	EstimatedDays            *int    `json:"estimated_days"`
	EstimatedDurationMinutes *int    `json:"estimated_duration_minutes"`
	SortOrder                *int    `json:"sort_order"`
	EstimatedDifficulty      *string `json:"estimated_difficulty"`
	DifficultyFeedback       *string `json:"difficulty_feedback"`
	ScheduledDate            *string `json:"scheduled_date"`
	ScheduledStartMinutes    *int    `json:"scheduled_start_minutes"`
}

func subtaskToJSON(s *domain.Subtask) gin.H {
	out := gin.H{
		"id":                   s.ID,
		"goal_id":              s.GoalID,
		"title":                s.Title,
		"general_description": s.GeneralDescription,
		"steps":                s.Steps,
		"status":               s.Status,
		"estimated_days":       s.EstimatedDays,
		"sort_order":           s.SortOrder,
		"created_at":           s.CreatedAt,
		"updated_at":           s.UpdatedAt,
		"scheduled_date":       s.ScheduledDate,
	}
	if s.EstimatedDurationMinutes > 0 {
		out["estimated_duration_minutes"] = s.EstimatedDurationMinutes
	}
	if s.EstimatedDifficulty != "" {
		out["estimated_difficulty"] = s.EstimatedDifficulty
	}
	if s.DifficultyFeedback != "" {
		out["difficulty_feedback"] = s.DifficultyFeedback
	}
	if s.ScheduledStartMinutes != nil {
		out["scheduled_start_minutes"] = *s.ScheduledStartMinutes
	}
	return out
}

// ListByGoal GET /goals/:id/subtasks
func (h *SubtaskHandlers) ListByGoal(c *gin.Context) {
	userID := GetUserID(c)
	goalID := c.Param("id")
	if goalID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "goal_id required"})
		return
	}
	list, err := h.uc.ListByGoal(goalID, userID)
	if err != nil {
		respondErr(c, err)
		return
	}
	out := make([]gin.H, 0, len(list))
	for _, s := range list {
		out = append(out, subtaskToJSON(s))
	}
	c.JSON(http.StatusOK, gin.H{"subtasks": out})
}

// Create POST /goals/:id/subtasks
func (h *SubtaskHandlers) Create(c *gin.Context) {
	userID := GetUserID(c)
	goalID := c.Param("id")
	if goalID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "goal_id required"})
		return
	}
	var req createSubtaskReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request"})
		return
	}
	if req.Status == "" {
		req.Status = "planned"
	}
	s, err := h.uc.Create(usecase.CreateSubtaskInput{
		GoalID:                   goalID,
		Title:                    req.Title,
		GeneralDescription:       req.GeneralDescription,
		Steps:                    req.Steps,
		Status:                   req.Status,
		EstimatedDays:            req.EstimatedDays,
		EstimatedDurationMinutes: req.EstimatedDurationMinutes,
		SortOrder:                req.SortOrder,
		EstimatedDifficulty:      req.EstimatedDifficulty,
		ScheduledDate:            req.ScheduledDate,
		ScheduledStartMinutes:    req.ScheduledStartMinutes,
	}, userID)
	if err != nil {
		respondErr(c, err)
		return
	}
	c.JSON(http.StatusCreated, subtaskToJSON(s))
}

// Update PATCH /subtasks/:id
func (h *SubtaskHandlers) Update(c *gin.Context) {
	userID := GetUserID(c)
	id := c.Param("id")
	var req updateSubtaskReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request"})
		return
	}
	s, err := h.uc.Update(id, userID, usecase.UpdateSubtaskInput{
		Title:                    req.Title,
		GeneralDescription:       req.GeneralDescription,
		Steps:                    req.Steps,
		Status:                   req.Status,
		EstimatedDays:            req.EstimatedDays,
		EstimatedDurationMinutes: req.EstimatedDurationMinutes,
		SortOrder:                req.SortOrder,
		EstimatedDifficulty:      req.EstimatedDifficulty,
		DifficultyFeedback:       req.DifficultyFeedback,
		ScheduledDate:            req.ScheduledDate,
		ScheduledStartMinutes:    req.ScheduledStartMinutes,
	})
	if err != nil {
		respondErr(c, err)
		return
	}
	c.JSON(http.StatusOK, subtaskToJSON(s))
}

// Delete DELETE /subtasks/:id
func (h *SubtaskHandlers) Delete(c *gin.Context) {
	userID := GetUserID(c)
	id := c.Param("id")
	if err := h.uc.Delete(id, userID); err != nil {
		respondErr(c, err)
		return
	}
	c.Status(http.StatusNoContent)
}

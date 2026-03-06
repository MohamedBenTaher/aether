package usecase

import (
	"context"
	"errors"
	"time"

	"aether/backend/internal/domain"
	"aether/backend/pkg/ai"
	"github.com/google/uuid"
)

var (
	ErrPlanNotFound    = errors.New("plan not found")
	ErrAINotConfigured = errors.New("AI plan generation is not configured (missing GROQ_API_KEY)")
)

// PlanUseCase handles plan read, generate, replan, and update-plan conversation.
type PlanUseCase struct {
	planRepo        PlanRepository
	goalRepo        GoalRepository
	subtaskRepo     SubtaskRepository
	planGenerator   ai.PlanGenerator
	updatePlanAgent ai.UpdatePlanAgent
}

// NewPlanUseCase returns a new PlanUseCase. planGenerator may be nil; then GeneratePlan/Replan return ErrAINotConfigured. updatePlanAgent may be nil; then UpdatePlan returns ErrAINotConfigured.
func NewPlanUseCase(planRepo PlanRepository, goalRepo GoalRepository, subtaskRepo SubtaskRepository, planGenerator ai.PlanGenerator, updatePlanAgent ai.UpdatePlanAgent) *PlanUseCase {
	return &PlanUseCase{
		planRepo:        planRepo,
		goalRepo:        goalRepo,
		subtaskRepo:     subtaskRepo,
		planGenerator:   planGenerator,
		updatePlanAgent: updatePlanAgent,
	}
}

// GeneratePlanRequest is the input for generating a plan from a user prompt.
type GeneratePlanRequest struct {
	GoalDescription   string
	TargetDate        time.Time
	TargetDateRaw     string
	SkillLevel        string
	TimeBudgetMinutes int // e.g. 120 when user said "in 2 hours"
	MessageHistory    []ai.ChatMessage
	PromptParams      ai.PlanPromptParams
}

// GeneratePlan uses the AI to generate a plan, persists it, and returns it.
func (uc *PlanUseCase) GeneratePlan(ctx context.Context, req GeneratePlanRequest) (*domain.Plan, error) {
	if uc.planGenerator == nil {
		return nil, ErrAINotConfigured
	}
	genReq := ai.GeneratePlanRequest{
		GoalDescription:   req.GoalDescription,
		TargetDate:        req.TargetDate,
		TargetDateRaw:     req.TargetDateRaw,
		SkillLevel:        req.SkillLevel,
		TimeBudgetMinutes: req.TimeBudgetMinutes,
		MessageHistory:   req.MessageHistory,
		PromptParams:     req.PromptParams,
	}
	if genReq.SkillLevel == "" {
		genReq.SkillLevel = "intermediate"
	}
	plan, err := uc.planGenerator.GeneratePlan(ctx, genReq)
	if err != nil {
		return nil, err
	}
	if err := uc.planRepo.Create(plan); err != nil {
		return nil, err
	}
	return plan, nil
}

// GetByID returns the plan.
func (uc *PlanUseCase) GetByID(id string) (*domain.Plan, error) {
	p, err := uc.planRepo.GetByID(id)
	if err != nil || p == nil {
		return nil, ErrPlanNotFound
	}
	return p, nil
}

// ReplanRequest is the input for replanning after a task was too difficult.
type ReplanRequest struct {
	GoalID              string
	UserID              string
	TooDifficultTaskTitle string
}

// Replan generates a less strenuous plan, updates the goal's plan and target date, and replaces subtasks.
func (uc *PlanUseCase) Replan(ctx context.Context, req ReplanRequest) (*domain.Goal, error) {
	if uc.planGenerator == nil {
		return nil, ErrAINotConfigured
	}
	goal, err := uc.goalRepo.GetByID(req.GoalID)
	if err != nil || goal == nil || goal.UserID != req.UserID {
		return nil, ErrGoalNotFound
	}
	subtasks, err := uc.subtaskRepo.ListByGoalID(req.GoalID)
	if err != nil {
		return nil, err
	}
	titles := make([]string, 0, len(subtasks))
	for _, s := range subtasks {
		titles = append(titles, s.Title)
	}
	currentTarget, _ := time.Parse("2006-01-02", goal.TargetDate)
	if currentTarget.IsZero() {
		currentTarget = time.Now().UTC().AddDate(0, 0, 30)
	}
	plan, err := uc.planGenerator.Replan(ctx, ai.ReplanRequest{
		GoalTitle:         goal.Title,
		CurrentTarget:     currentTarget,
		CurrentSubtasks:   titles,
		TooDifficultTask:  req.TooDifficultTaskTitle,
	})
	if err != nil {
		return nil, err
	}
	if err := uc.planRepo.Create(plan); err != nil {
		return nil, err
	}
	// New target date: today + plan duration
	newTarget := time.Now().UTC().AddDate(0, 0, plan.DurationDays).Format("2006-01-02")
	goal.PlanID = plan.ID
	goal.TargetDate = newTarget
	goal.UpdatedAt = time.Now().UTC().Format(time.RFC3339)
	if err := uc.goalRepo.Update(goal); err != nil {
		return nil, err
	}
	if err := uc.subtaskRepo.DeleteByGoalID(req.GoalID); err != nil {
		return nil, err
	}
	now := time.Now().UTC().Format(time.RFC3339)
	for i, st := range plan.Subtasks {
		s := &domain.Subtask{
			ID:                  uuid.New().String(),
			GoalID:              req.GoalID,
			Title:               st.Title,
			GeneralDescription:  st.GeneralDescription,
			Steps:               st.Steps,
			Status:              "pending",
			EstimatedDays:       st.EstimatedDays,
			EstimatedDifficulty: st.EstimatedDifficulty,
			SortOrder:           i,
			CreatedAt:           now,
			UpdatedAt:           now,
		}
		if err := uc.subtaskRepo.Create(s); err != nil {
			return nil, err
		}
	}
	return goal, nil
}

// UpdatePlanRequest is the input for one turn of the update-plan conversation.
type UpdatePlanRequest struct {
	GoalID        string
	UserID        string
	MessageHistory []ai.ChatMessage
}

// UpdatePlanResponse is the result: either a message or applied (subtasks replaced).
type UpdatePlanResponse struct {
	Message *string // follow-up when more conversation is needed
	Applied bool    // true when the plan was replaced
}

// UpdatePlan runs one turn of the update-plan conversation. If the agent returns ready_to_apply, replaces the goal's subtasks and returns Applied=true.
func (uc *PlanUseCase) UpdatePlan(ctx context.Context, req UpdatePlanRequest) (*UpdatePlanResponse, error) {
	if uc.updatePlanAgent == nil {
		return nil, ErrAINotConfigured
	}
	goal, err := uc.goalRepo.GetByID(req.GoalID)
	if err != nil || goal == nil || goal.UserID != req.UserID {
		return nil, ErrGoalNotFound
	}
	subtasks, err := uc.subtaskRepo.ListByGoalID(req.GoalID)
	if err != nil {
		return nil, err
	}
	titles := make([]string, 0, len(subtasks))
	for _, s := range subtasks {
		titles = append(titles, s.Title)
	}
	goalTitle := goal.TitleFull
	if goalTitle == "" {
		goalTitle = goal.Title
	}
	aiResp, err := uc.updatePlanAgent.UpdatePlanTurn(ctx, ai.UpdatePlanRequest{
		GoalTitle:           goalTitle,
		CurrentSubtaskTitles: titles,
		MessageHistory:      req.MessageHistory,
	})
	if err != nil {
		return nil, err
	}
	if aiResp.Message != nil {
		return &UpdatePlanResponse{Message: aiResp.Message}, nil
	}
	if len(aiResp.ReadyToApply) == 0 {
		msg := "How would you like to update your plan? For example: make it shorter, longer, add a step, or focus on a certain part."
		return &UpdatePlanResponse{Message: &msg}, nil
	}
	// Replace subtasks
	if err := uc.subtaskRepo.DeleteByGoalID(req.GoalID); err != nil {
		return nil, err
	}
	now := time.Now().UTC().Format(time.RFC3339)
	for i, st := range aiResp.ReadyToApply {
		s := &domain.Subtask{
			ID:                 uuid.New().String(),
			GoalID:             req.GoalID,
			Title:              st.Title,
			GeneralDescription: st.GeneralDescription,
			Steps:              st.Steps,
			Status:             "pending",
			EstimatedDays:      st.EstimatedDays,
			EstimatedDifficulty: st.EstimatedDifficulty,
			SortOrder:          i,
			CreatedAt:          now,
			UpdatedAt:          now,
		}
		if err := uc.subtaskRepo.Create(s); err != nil {
			return nil, err
		}
	}
	return &UpdatePlanResponse{Applied: true}, nil
}

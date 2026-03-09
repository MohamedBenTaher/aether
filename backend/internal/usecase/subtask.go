package usecase

import (
	"time"

	"aether/backend/internal/domain"
	"github.com/google/uuid"
)

// SubtaskUseCase handles subtask CRUD. Needs GoalRepository to check ownership.
type SubtaskUseCase struct {
	subtaskRepo SubtaskRepository
	goalRepo    GoalRepository
}

// NewSubtaskUseCase returns a new SubtaskUseCase.
func NewSubtaskUseCase(subtaskRepo SubtaskRepository, goalRepo GoalRepository) *SubtaskUseCase {
	return &SubtaskUseCase{subtaskRepo: subtaskRepo, goalRepo: goalRepo}
}

// CreateSubtaskInput ...
type CreateSubtaskInput struct {
	GoalID                   string
	Title                    string
	GeneralDescription       string
	Steps                    string
	Status                   string
	EstimatedDays            int
	EstimatedDurationMinutes int
	SortOrder                int
	EstimatedDifficulty      string
	ScheduledDate            string
	ScheduledStartMinutes    *int
}

// Create creates a subtask if the goal belongs to the user.
func (uc *SubtaskUseCase) Create(in CreateSubtaskInput, userID string) (*domain.Subtask, error) {
	goal, err := uc.goalRepo.GetByID(in.GoalID)
	if err != nil || goal == nil || goal.UserID != userID {
		return nil, ErrGoalNotFound
	}
	now := time.Now().UTC().Format(time.RFC3339)
	s := &domain.Subtask{
		ID:                       uuid.New().String(),
		GoalID:                   in.GoalID,
		Title:                    in.Title,
		GeneralDescription:       in.GeneralDescription,
		Steps:                    in.Steps,
		Status:                   in.Status,
		EstimatedDays:            in.EstimatedDays,
		EstimatedDurationMinutes: in.EstimatedDurationMinutes,
		SortOrder:                in.SortOrder,
		EstimatedDifficulty:      in.EstimatedDifficulty,
		ScheduledDate:            in.ScheduledDate,
		ScheduledStartMinutes:    in.ScheduledStartMinutes,
		CreatedAt:                now,
		UpdatedAt:                now,
	}
	if err := uc.subtaskRepo.Create(s); err != nil {
		return nil, err
	}
	return s, nil
}

// ListByGoal returns subtasks for the goal if it belongs to the user.
func (uc *SubtaskUseCase) ListByGoal(goalID, userID string) ([]*domain.Subtask, error) {
	goal, err := uc.goalRepo.GetByID(goalID)
	if err != nil || goal == nil || goal.UserID != userID {
		return nil, ErrGoalNotFound
	}
	return uc.subtaskRepo.ListByGoalID(goalID)
}

// UpdateSubtaskInput for partial update.
type UpdateSubtaskInput struct {
	Title                    *string
	GeneralDescription       *string
	Steps                    *string
	Status                   *string
	EstimatedDays            *int
	EstimatedDurationMinutes *int
	SortOrder                *int
	EstimatedDifficulty      *string
	DifficultyFeedback       *string
	ScheduledDate            *string
	ScheduledStartMinutes    *int
}

// Update updates the subtask if its goal belongs to the user.
func (uc *SubtaskUseCase) Update(id, userID string, in UpdateSubtaskInput) (*domain.Subtask, error) {
	s, err := uc.subtaskRepo.GetByID(id)
	if err != nil || s == nil {
		return nil, ErrSubtaskNotFound
	}
	goal, err := uc.goalRepo.GetByID(s.GoalID)
	if err != nil || goal == nil || goal.UserID != userID {
		return nil, ErrSubtaskNotFound
	}
	if in.Title != nil {
		s.Title = *in.Title
	}
	if in.GeneralDescription != nil {
		s.GeneralDescription = *in.GeneralDescription
	}
	if in.Steps != nil {
		s.Steps = *in.Steps
	}
	if in.Status != nil {
		s.Status = *in.Status
	}
	if in.EstimatedDays != nil {
		s.EstimatedDays = *in.EstimatedDays
	}
	if in.EstimatedDurationMinutes != nil {
		s.EstimatedDurationMinutes = *in.EstimatedDurationMinutes
	}
	if in.SortOrder != nil {
		s.SortOrder = *in.SortOrder
	}
	if in.EstimatedDifficulty != nil {
		s.EstimatedDifficulty = *in.EstimatedDifficulty
	}
	if in.DifficultyFeedback != nil {
		s.DifficultyFeedback = *in.DifficultyFeedback
	}
	if in.ScheduledDate != nil {
		s.ScheduledDate = *in.ScheduledDate
	}
	if in.ScheduledStartMinutes != nil {
		s.ScheduledStartMinutes = in.ScheduledStartMinutes
	}
	s.UpdatedAt = time.Now().UTC().Format(time.RFC3339)
	if err := uc.subtaskRepo.Update(s); err != nil {
		return nil, err
	}
	return s, nil
}

// Delete removes the subtask if its goal belongs to the user.
func (uc *SubtaskUseCase) Delete(id, userID string) error {
	s, err := uc.subtaskRepo.GetByID(id)
	if err != nil || s == nil {
		return ErrSubtaskNotFound
	}
	goal, err := uc.goalRepo.GetByID(s.GoalID)
	if err != nil || goal == nil || goal.UserID != userID {
		return ErrSubtaskNotFound
	}
	return uc.subtaskRepo.Delete(id)
}

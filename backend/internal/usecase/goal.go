package usecase

import (
	"strings"
	"time"

	"aether/backend/internal/domain"
	"github.com/google/uuid"
)

const maxTitleLen = 40 // summarized title for lists/cards (trim to word boundary)

// summarizeTitle returns a short title for lists/cards. If s is longer than maxTitleLen,
// returns first part trimmed at word boundary + "…"; otherwise returns s unchanged.
func summarizeTitle(s string) string {
	s = strings.TrimSpace(s)
	if s == "" {
		return s
	}
	if len(s) <= maxTitleLen {
		return s
	}
	trunc := s[:maxTitleLen]
	lastSpace := strings.LastIndex(trunc, " ")
	if lastSpace > 0 {
		trunc = trunc[:lastSpace]
	}
	return strings.TrimSpace(trunc) + "…"
}

// GoalUseCase handles goal CRUD.
type GoalUseCase struct {
	goalRepo GoalRepository
}

// NewGoalUseCase returns a new GoalUseCase.
func NewGoalUseCase(goalRepo GoalRepository) *GoalUseCase {
	return &GoalUseCase{goalRepo: goalRepo}
}

// CreateGoalInput ...
type CreateGoalInput struct {
	UserID      string
	Title       string
	Description string
	TargetDate  string
	PlanID      string
	Icon        string // icon name from app library (e.g. goals, code, book); empty = default
}

// Create creates a goal. Title is stored as a short summary for lists; full title is stored for the goal detail page.
func (uc *GoalUseCase) Create(in CreateGoalInput) (*domain.Goal, error) {
	now := time.Now().UTC().Format(time.RFC3339)
	titleFull := strings.TrimSpace(in.Title)
	titleShort := summarizeTitle(titleFull)
	if titleShort == "" {
		titleShort = titleFull
	}
	if titleFull == "" {
		titleFull = titleShort
	}
	icon := strings.TrimSpace(in.Icon)
	g := &domain.Goal{
		ID:          uuid.New().String(),
		UserID:      in.UserID,
		Title:       titleShort,
		TitleFull:   titleFull,
		Description: in.Description,
		TargetDate:  in.TargetDate,
		Status:      "active",
		PlanID:      in.PlanID,
		Icon:        icon,
		CreatedAt:   now,
		UpdatedAt:   now,
	}
	if err := uc.goalRepo.Create(g); err != nil {
		return nil, err
	}
	return g, nil
}

// GetByID returns the goal if it belongs to the user.
func (uc *GoalUseCase) GetByID(id, userID string) (*domain.Goal, error) {
	g, err := uc.goalRepo.GetByID(id)
	if err != nil || g == nil {
		return nil, err
	}
	if g.UserID != userID {
		return nil, ErrGoalNotFound
	}
	return g, nil
}

// ListByUser returns all goals for the user.
func (uc *GoalUseCase) ListByUser(userID string) ([]*domain.Goal, error) {
	return uc.goalRepo.ListByUserID(userID)
}

// UpdateGoalInput for partial update.
type UpdateGoalInput struct {
	Title       *string
	Description *string
	TargetDate  *string
	Status      *string
	Icon        *string
}

// Update updates the goal if it belongs to the user.
func (uc *GoalUseCase) Update(id, userID string, in UpdateGoalInput) (*domain.Goal, error) {
	g, err := uc.goalRepo.GetByID(id)
	if err != nil || g == nil || g.UserID != userID {
		return nil, ErrGoalNotFound
	}
	if in.Title != nil {
		titleFull := strings.TrimSpace(*in.Title)
		g.TitleFull = titleFull
		g.Title = summarizeTitle(titleFull)
		if g.Title == "" {
			g.Title = titleFull
		}
	}
	if in.Description != nil {
		g.Description = *in.Description
	}
	if in.TargetDate != nil {
		g.TargetDate = *in.TargetDate
	}
	if in.Status != nil {
		g.Status = *in.Status
	}
	if in.Icon != nil {
		g.Icon = strings.TrimSpace(*in.Icon)
	}
	g.UpdatedAt = time.Now().UTC().Format(time.RFC3339)
	if err := uc.goalRepo.Update(g); err != nil {
		return nil, err
	}
	return g, nil
}

// Delete soft-deletes the goal if it belongs to the user, storing the given reason.
func (uc *GoalUseCase) Delete(id, userID string, reason, reasonOther string) error {
	g, err := uc.goalRepo.GetByID(id)
	if err != nil || g == nil || g.UserID != userID {
		return ErrGoalNotFound
	}
	deletedAt := time.Now().UTC().Format(time.RFC3339)
	return uc.goalRepo.SoftDelete(id, deletedAt, reason, reasonOther)
}

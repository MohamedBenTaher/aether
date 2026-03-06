package usecase

import (
	"time"

	"aether/backend/internal/domain"
)

// UserRepository is defined in the usecase layer; implemented by repository/sqlite.
type UserRepository interface {
	Create(user *domain.User) error
	GetByID(id string) (*domain.User, error)
	GetByEmail(email string) (*domain.User, error)
	UpdateNotificationPrefs(userID string, enabled bool, reminderTime string, pushToken *string) error
	UpdateTier(userID string, tier string) error
	GetUsersDueForNudge(now time.Time) ([]*domain.User, error)
	MarkNudgeSent(userID string, date string) error
}

// GoalRepository ...
type GoalRepository interface {
	Create(goal *domain.Goal) error
	GetByID(id string) (*domain.Goal, error)
	ListByUserID(userID string) ([]*domain.Goal, error)
	Update(goal *domain.Goal) error
	SoftDelete(id, deletedAt, reason, reasonOther string) error
}

// SubtaskRepository ...
type SubtaskRepository interface {
	Create(subtask *domain.Subtask) error
	GetByID(id string) (*domain.Subtask, error)
	ListByGoalID(goalID string) ([]*domain.Subtask, error)
	Update(subtask *domain.Subtask) error
	Delete(id string) error
	DeleteByGoalID(goalID string) error
}

// PlanRepository ...
type PlanRepository interface {
	Create(plan *domain.Plan) error
	GetByID(id string) (*domain.Plan, error)
}

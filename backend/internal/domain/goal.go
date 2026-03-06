package domain

// Goal represents a user goal (namespace for subtasks).
type Goal struct {
	ID                  string
	UserID              string
	Title               string // short/summarized for lists and cards
	TitleFull           string // full title for goal detail page
	Description         string // optional longer description; can be markdown
	TargetDate          string // YYYY-MM-DD
	Status              string
	PlanID              string
	Icon                string // icon name from app icon library (e.g. goals, code, book); empty = default
	DeletedAt           string // set when soft-deleted (RFC3339)
	DeletionReason      string // e.g. change_of_priorities, time_wasnt_enough, goal_was_too_hard, other
	DeletionReasonOther string // free text when reason is "other"
	CreatedAt           string
	UpdatedAt           string
}

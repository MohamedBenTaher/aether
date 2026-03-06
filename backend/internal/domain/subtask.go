package domain

// Subtask is a single step under a goal.
type Subtask struct {
	ID                        string
	GoalID                    string
	Title                     string
	GeneralDescription        string // Short summary of the task
	Steps                     string // Detailed steps in Markdown (formerly description)
	Status                    string
	EstimatedDays              int
	EstimatedDurationMinutes  int
	SortOrder                  int
	EstimatedDifficulty        string // AI estimate: "easy" | "medium" | "hard"
	DifficultyFeedback         string // User feedback when done: "easy" | "just_right" | "too_difficult"
	CreatedAt                  string
	UpdatedAt                  string
}

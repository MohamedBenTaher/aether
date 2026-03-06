package domain

// Plan holds AI-generated plan metadata and structure.
type Plan struct {
	ID                string
	Summary           string
	Frequency         string
	DurationDays      int
	TotalTasks        int
	ExplainabilityText string
	CreatedAt         string
	Milestones        []Milestone
	Subtasks          []PlanSubtask // For generate response; may not have IDs yet
}

// Milestone is one phase in a plan.
type Milestone struct {
	ID        string
	PlanID    string
	Title     string
	SortOrder int
}

// PlanSubtask is a subtask template returned by AI (e.g. for plan generation).
type PlanSubtask struct {
	Title                    string
	GeneralDescription       string // Short summary
	Steps                    string // Detailed steps in Markdown
	EstimatedDays            int
	EstimatedDurationMinutes int    // optional; e.g. 30 for "30 min per task"
	EstimatedDifficulty      string // AI estimate: "easy" | "medium" | "hard"
	SortOrder                int
}

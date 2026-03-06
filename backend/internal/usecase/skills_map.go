package usecase

import (
	"context"
	"strings"

	"aether/backend/pkg/ai"
)

// SkillsMapUseCase aggregates completed work and builds the skills map + suggestions.
type SkillsMapUseCase struct {
	goalRepo    GoalRepository
	subtaskRepo SubtaskRepository
	skillsAgent ai.SkillsMapAgent
}

// NewSkillsMapUseCase returns a new SkillsMapUseCase.
func NewSkillsMapUseCase(goalRepo GoalRepository, subtaskRepo SubtaskRepository, skillsAgent ai.SkillsMapAgent) *SkillsMapUseCase {
	return &SkillsMapUseCase{goalRepo: goalRepo, subtaskRepo: subtaskRepo, skillsAgent: skillsAgent}
}

// SkillsMapSummary is the summary part of the skills map response.
type SkillsMapSummary struct {
	CompletedGoals int `json:"completed_goals"`
	CompletedTasks int `json:"completed_tasks"`
}

// SkillLabel is one skill with an optional count of related completed tasks.
type SkillLabel struct {
	Label string `json:"label"`
	Count int    `json:"count"`
}

// SkillsMapResponse is the response for GET /me/skills-map.
type SkillsMapResponse struct {
	Summary   SkillsMapSummary `json:"summary"`
	Skills    []SkillLabel     `json:"skills"`
	Narrative string          `json:"narrative,omitempty"`
}

// completedWork holds aggregated completed goals and tasks for a user.
type completedWork struct {
	goalTitles   []string
	taskTitles   []string
	goalTitleSet map[string]bool // unique goal titles we counted as "completed" (had at least one done subtask)
	taskTexts    []string        // for counting: each completed task's goal title + task title
}

func (uc *SkillsMapUseCase) aggregateCompleted(ctx context.Context, userID string) (*completedWork, error) {
	goals, err := uc.goalRepo.ListByUserID(userID)
	if err != nil {
		return nil, err
	}
	var goalTitles []string
	var taskTitles []string
	goalTitleSet := make(map[string]bool)
	var taskTexts []string
	for _, g := range goals {
		subtasks, err := uc.subtaskRepo.ListByGoalID(g.ID)
		if err != nil {
			return nil, err
		}
		var hasDone bool
		for _, s := range subtasks {
			if s.Status != "done" {
				continue
			}
			hasDone = true
			taskTitles = append(taskTitles, s.Title)
			taskTexts = append(taskTexts, g.Title+" "+g.TitleFull+" "+s.Title)
		}
		if hasDone {
			goalTitles = append(goalTitles, g.Title)
			if g.TitleFull != "" && g.TitleFull != g.Title {
				goalTitles = append(goalTitles, g.TitleFull)
			}
			goalTitleSet[g.Title] = true
		}
	}
	return &completedWork{
		goalTitles:   goalTitles,
		taskTitles:   taskTitles,
		goalTitleSet: goalTitleSet,
		taskTexts:    taskTexts,
	}, nil
}

// countForSkill returns how many completed tasks "relate" to the skill (label appears in goal/task text).
func countForSkill(skillLabel string, taskTexts []string) int {
	lower := strings.ToLower(skillLabel)
	count := 0
	for _, t := range taskTexts {
		if strings.Contains(strings.ToLower(t), lower) {
			count++
		}
	}
	if count == 0 {
		return 1
	}
	return count
}

// GetMap returns the skills map for the user: summary, skills (with counts), and narrative.
func (uc *SkillsMapUseCase) GetMap(ctx context.Context, userID string) (*SkillsMapResponse, error) {
	work, err := uc.aggregateCompleted(ctx, userID)
	if err != nil {
		return nil, err
	}
	resp := &SkillsMapResponse{
		Summary: SkillsMapSummary{
			CompletedGoals: len(work.goalTitleSet),
			CompletedTasks: len(work.taskTitles),
		},
		Skills: []SkillLabel{},
	}
	if len(work.taskTitles) == 0 {
		resp.Narrative = "Complete goals and tasks to see your skills map here."
		return resp, nil
	}
	if uc.skillsAgent != nil {
		labels, err := uc.skillsAgent.ExtractSkills(ctx, work.goalTitles, work.taskTitles)
		if err != nil {
			// non-fatal: return map without skills
			return resp, nil
		}
		for _, label := range labels {
			label = strings.TrimSpace(label)
			if label == "" {
				continue
			}
			resp.Skills = append(resp.Skills, SkillLabel{
				Label: label,
				Count: countForSkill(label, work.taskTexts),
			})
		}
		if len(resp.Skills) > 0 {
			parts := make([]string, 0, len(resp.Skills))
			for _, s := range resp.Skills {
				parts = append(parts, s.Label)
			}
			resp.Narrative = "You've built foundations in " + strings.Join(parts, ", ") + ". Natural next steps below."
		}
	}
	return resp, nil
}

// SuggestionsResponse is the response for GET /me/skills-map/suggestions.
type SuggestionsResponse struct {
	Suggestions []SuggestedGoalItem `json:"suggestions"`
}

// SuggestedGoalItem is one suggested goal with title and rationale.
type SuggestedGoalItem struct {
	Title    string `json:"title"`
	Rationale string `json:"rationale"`
}

// GetSuggestions returns 1–3 suggested next goals for the user.
func (uc *SkillsMapUseCase) GetSuggestions(ctx context.Context, userID string) (*SuggestionsResponse, error) {
	work, err := uc.aggregateCompleted(ctx, userID)
	if err != nil {
		return nil, err
	}
	resp := &SuggestionsResponse{Suggestions: []SuggestedGoalItem{}}
	if uc.skillsAgent == nil {
		return resp, nil
	}
	// Recent goal titles: from goals that had completed tasks (up to 5 unique)
	recentTitles := make([]string, 0, 5)
	seen := make(map[string]bool)
	for _, t := range work.goalTitles {
		if seen[t] {
			continue
		}
		seen[t] = true
		recentTitles = append(recentTitles, t)
		if len(recentTitles) >= 5 {
			break
		}
	}
	var skills []string
	if len(work.taskTitles) > 0 {
		skills, _ = uc.skillsAgent.ExtractSkills(ctx, work.goalTitles, work.taskTitles)
	}
	suggestions, err := uc.skillsAgent.SuggestNextGoals(ctx, skills, recentTitles)
	if err != nil {
		return resp, nil
	}
	for _, s := range suggestions {
		resp.Suggestions = append(resp.Suggestions, SuggestedGoalItem{Title: s.Title, Rationale: s.Rationale})
	}
	return resp, nil
}

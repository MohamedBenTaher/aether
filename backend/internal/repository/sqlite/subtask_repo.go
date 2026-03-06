package sqlite

import (
	"database/sql"

	"aether/backend/internal/domain"
	"aether/backend/internal/usecase"
)

var _ usecase.SubtaskRepository = (*SubtaskRepo)(nil)

// SubtaskRepo implements usecase.SubtaskRepository with SQLite.
type SubtaskRepo struct{ db *sql.DB }

// NewSubtaskRepo returns a new SubtaskRepo.
func NewSubtaskRepo(db *sql.DB) *SubtaskRepo { return &SubtaskRepo{db: db} }

func (r *SubtaskRepo) Create(s *domain.Subtask) error {
	_, err := r.db.Exec(
		`INSERT INTO subtasks (id, goal_id, title, general_description, steps, status, estimated_days, estimated_duration_minutes, sort_order, estimated_difficulty, difficulty_feedback, created_at, updated_at)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		s.ID, s.GoalID, s.Title, s.GeneralDescription, s.Steps, s.Status, s.EstimatedDays, s.EstimatedDurationMinutes, s.SortOrder, s.EstimatedDifficulty, s.DifficultyFeedback, s.CreatedAt, s.UpdatedAt,
	)
	return err
}

func (r *SubtaskRepo) GetByID(id string) (*domain.Subtask, error) {
	var s domain.Subtask
	err := r.db.QueryRow(
		`SELECT id, goal_id, title, COALESCE(general_description,''), COALESCE(steps,''), status, estimated_days, COALESCE(estimated_duration_minutes,0), sort_order, COALESCE(estimated_difficulty,''), COALESCE(difficulty_feedback,''), created_at, updated_at FROM subtasks WHERE id = ?`, id,
	).Scan(&s.ID, &s.GoalID, &s.Title, &s.GeneralDescription, &s.Steps, &s.Status, &s.EstimatedDays, &s.EstimatedDurationMinutes, &s.SortOrder, &s.EstimatedDifficulty, &s.DifficultyFeedback, &s.CreatedAt, &s.UpdatedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	return &s, nil
}

func (r *SubtaskRepo) ListByGoalID(goalID string) ([]*domain.Subtask, error) {
	rows, err := r.db.Query(
		`SELECT id, goal_id, title, COALESCE(general_description,''), COALESCE(steps,''), status, estimated_days, COALESCE(estimated_duration_minutes,0), sort_order, COALESCE(estimated_difficulty,''), COALESCE(difficulty_feedback,''), created_at, updated_at FROM subtasks WHERE goal_id = ? ORDER BY sort_order, created_at`, goalID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var list []*domain.Subtask
	for rows.Next() {
		var s domain.Subtask
		if err := rows.Scan(&s.ID, &s.GoalID, &s.Title, &s.GeneralDescription, &s.Steps, &s.Status, &s.EstimatedDays, &s.EstimatedDurationMinutes, &s.SortOrder, &s.EstimatedDifficulty, &s.DifficultyFeedback, &s.CreatedAt, &s.UpdatedAt); err != nil {
			return nil, err
		}
		list = append(list, &s)
	}
	return list, rows.Err()
}

func (r *SubtaskRepo) Update(s *domain.Subtask) error {
	_, err := r.db.Exec(
		`UPDATE subtasks SET title = ?, general_description = ?, steps = ?, status = ?, estimated_days = ?, estimated_duration_minutes = ?, sort_order = ?, estimated_difficulty = ?, difficulty_feedback = ?, updated_at = ? WHERE id = ?`,
		s.Title, s.GeneralDescription, s.Steps, s.Status, s.EstimatedDays, s.EstimatedDurationMinutes, s.SortOrder, s.EstimatedDifficulty, s.DifficultyFeedback, s.UpdatedAt, s.ID,
	)
	return err
}

func (r *SubtaskRepo) Delete(id string) error {
	_, err := r.db.Exec(`DELETE FROM subtasks WHERE id = ?`, id)
	return err
}

func (r *SubtaskRepo) DeleteByGoalID(goalID string) error {
	_, err := r.db.Exec(`DELETE FROM subtasks WHERE goal_id = ?`, goalID)
	return err
}

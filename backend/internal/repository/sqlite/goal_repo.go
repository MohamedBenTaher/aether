package sqlite

import (
	"database/sql"

	"aether/backend/internal/domain"
	"aether/backend/internal/usecase"
)

var _ usecase.GoalRepository = (*GoalRepo)(nil)

// GoalRepo implements usecase.GoalRepository with SQLite.
type GoalRepo struct{ db *sql.DB }

// NewGoalRepo returns a new GoalRepo.
func NewGoalRepo(db *sql.DB) *GoalRepo { return &GoalRepo{db: db} }

func (r *GoalRepo) Create(g *domain.Goal) error {
	_, err := r.db.Exec(
		`INSERT INTO goals (id, user_id, title, title_full, description, target_date, status, plan_id, icon, created_at, updated_at)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		g.ID, g.UserID, g.Title, g.TitleFull, g.Description, g.TargetDate, g.Status, nullString(g.PlanID), nullString(g.Icon), g.CreatedAt, g.UpdatedAt,
	)
	return err
}

func (r *GoalRepo) GetByID(id string) (*domain.Goal, error) {
	var g domain.Goal
	var planID sql.NullString
	err := r.db.QueryRow(
		`SELECT id, user_id, title, COALESCE(title_full,''), COALESCE(description,''), target_date, status, plan_id, COALESCE(icon,''), COALESCE(deleted_at,''), COALESCE(deletion_reason,''), COALESCE(deletion_reason_other,''), created_at, updated_at FROM goals WHERE id = ? AND (deleted_at IS NULL OR deleted_at = '')`, id,
	).Scan(&g.ID, &g.UserID, &g.Title, &g.TitleFull, &g.Description, &g.TargetDate, &g.Status, &planID, &g.Icon, &g.DeletedAt, &g.DeletionReason, &g.DeletionReasonOther, &g.CreatedAt, &g.UpdatedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	g.PlanID = planID.String
	return &g, nil
}

func (r *GoalRepo) ListByUserID(userID string) ([]*domain.Goal, error) {
	rows, err := r.db.Query(
		`SELECT id, user_id, title, COALESCE(title_full,''), COALESCE(description,''), target_date, status, plan_id, COALESCE(icon,''), COALESCE(deleted_at,''), COALESCE(deletion_reason,''), COALESCE(deletion_reason_other,''), created_at, updated_at FROM goals WHERE user_id = ? AND (deleted_at IS NULL OR deleted_at = '') ORDER BY created_at DESC`, userID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var list []*domain.Goal
	for rows.Next() {
		var g domain.Goal
		var planID sql.NullString
		if err := rows.Scan(&g.ID, &g.UserID, &g.Title, &g.TitleFull, &g.Description, &g.TargetDate, &g.Status, &planID, &g.Icon, &g.DeletedAt, &g.DeletionReason, &g.DeletionReasonOther, &g.CreatedAt, &g.UpdatedAt); err != nil {
			return nil, err
		}
		g.PlanID = planID.String
		list = append(list, &g)
	}
	return list, rows.Err()
}

func (r *GoalRepo) Update(g *domain.Goal) error {
	_, err := r.db.Exec(
		`UPDATE goals SET title = ?, title_full = ?, description = ?, target_date = ?, status = ?, plan_id = ?, icon = ?, updated_at = ? WHERE id = ?`,
		g.Title, g.TitleFull, g.Description, g.TargetDate, g.Status, nullString(g.PlanID), nullString(g.Icon), g.UpdatedAt, g.ID,
	)
	return err
}

// SoftDelete marks the goal as deleted (deleted_at, deletion_reason, deletion_reason_other).
func (r *GoalRepo) SoftDelete(id, deletedAt, reason, reasonOther string) error {
	_, err := r.db.Exec(
		`UPDATE goals SET deleted_at = ?, deletion_reason = ?, deletion_reason_other = ?, updated_at = ? WHERE id = ?`,
		deletedAt, reason, reasonOther, deletedAt, id,
	)
	return err
}

func nullString(s string) interface{} {
	if s == "" {
		return nil
	}
	return s
}

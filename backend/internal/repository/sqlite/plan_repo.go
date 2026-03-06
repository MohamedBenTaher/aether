package sqlite

import (
	"database/sql"

	"aether/backend/internal/domain"
	"aether/backend/internal/usecase"
)

var _ usecase.PlanRepository = (*PlanRepo)(nil)

// PlanRepo implements usecase.PlanRepository with SQLite.
type PlanRepo struct{ db *sql.DB }

// NewPlanRepo returns a new PlanRepo.
func NewPlanRepo(db *sql.DB) *PlanRepo { return &PlanRepo{db: db} }

func (r *PlanRepo) Create(p *domain.Plan) error {
	tx, err := r.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if _, err := tx.Exec(
		`INSERT INTO plans (id, summary, frequency, duration_days, total_tasks, explainability_text, created_at)
		 VALUES (?, ?, ?, ?, ?, ?, ?)`,
		p.ID, p.Summary, p.Frequency, p.DurationDays, p.TotalTasks, p.ExplainabilityText, p.CreatedAt,
	); err != nil {
		return err
	}
	for _, m := range p.Milestones {
		if _, err := tx.Exec(
			`INSERT INTO milestones (id, plan_id, title, sort_order) VALUES (?, ?, ?, ?)`,
			m.ID, m.PlanID, m.Title, m.SortOrder,
		); err != nil {
			return err
		}
	}
	return tx.Commit()
}

func (r *PlanRepo) GetByID(id string) (*domain.Plan, error) {
	var p domain.Plan
	err := r.db.QueryRow(
		`SELECT id, summary, frequency, duration_days, total_tasks, explainability_text, created_at FROM plans WHERE id = ?`, id,
	).Scan(&p.ID, &p.Summary, &p.Frequency, &p.DurationDays, &p.TotalTasks, &p.ExplainabilityText, &p.CreatedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	rows, err := r.db.Query(`SELECT id, plan_id, title, sort_order FROM milestones WHERE plan_id = ? ORDER BY sort_order`, id)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var m domain.Milestone
		if err := rows.Scan(&m.ID, &m.PlanID, &m.Title, &m.SortOrder); err != nil {
			return nil, err
		}
		p.Milestones = append(p.Milestones, m)
	}
	return &p, rows.Err()
}

package sqlite

import (
	"database/sql"
	"time"

	"aether/backend/internal/domain"
	"aether/backend/internal/usecase"
)

var _ usecase.UserRepository = (*UserRepo)(nil)

// UserRepo implements usecase.UserRepository with SQLite.
type UserRepo struct{ db *sql.DB }

// NewUserRepo returns a new UserRepo.
func NewUserRepo(db *sql.DB) *UserRepo { return &UserRepo{db: db} }

const userCols = `id, email, password_hash, tier, created_at, updated_at,
	COALESCE(daily_reminder_enabled, 0), COALESCE(daily_reminder_time, '09:00'), COALESCE(push_token, ''), COALESCE(last_nudge_sent_at, '')`

func (r *UserRepo) Create(u *domain.User) error {
	_, err := r.db.Exec(
		`INSERT INTO users (id, email, password_hash, tier, created_at, updated_at)
		 VALUES (?, ?, ?, ?, ?, ?)`,
		u.ID, u.Email, u.PasswordHash, u.Tier, u.CreatedAt, u.UpdatedAt,
	)
	return err
}

func (r *UserRepo) GetByID(id string) (*domain.User, error) {
	var u domain.User
	var pushToken, lastNudge sql.NullString
	err := r.db.QueryRow(
		`SELECT `+userCols+` FROM users WHERE id = ?`, id,
	).Scan(&u.ID, &u.Email, &u.PasswordHash, &u.Tier, &u.CreatedAt, &u.UpdatedAt,
		&u.DailyReminderEnabled, &u.DailyReminderTime, &pushToken, &lastNudge)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	u.PushToken = pushToken.String
	u.LastNudgeSentAt = lastNudge.String
	return &u, nil
}

func (r *UserRepo) GetByEmail(email string) (*domain.User, error) {
	var u domain.User
	var pushToken, lastNudge sql.NullString
	err := r.db.QueryRow(
		`SELECT `+userCols+` FROM users WHERE email = ?`, email,
	).Scan(&u.ID, &u.Email, &u.PasswordHash, &u.Tier, &u.CreatedAt, &u.UpdatedAt,
		&u.DailyReminderEnabled, &u.DailyReminderTime, &pushToken, &lastNudge)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	u.PushToken = pushToken.String
	u.LastNudgeSentAt = lastNudge.String
	return &u, nil
}

func (r *UserRepo) UpdateNotificationPrefs(userID string, enabled bool, reminderTime string, pushToken *string) error {
	now := time.Now().UTC().Format(time.RFC3339)
	if pushToken != nil {
		_, err := r.db.Exec(
			`UPDATE users SET daily_reminder_enabled = ?, daily_reminder_time = ?, push_token = ?, updated_at = ? WHERE id = ?`,
			boolToInt(enabled), reminderTime, nullString(*pushToken), now, userID,
		)
		return err
	}
	_, err := r.db.Exec(
		`UPDATE users SET daily_reminder_enabled = ?, daily_reminder_time = ?, updated_at = ? WHERE id = ?`,
		boolToInt(enabled), reminderTime, now, userID,
	)
	return err
}

// UpdateTier sets the user's subscription tier (e.g. "free", "pro").
func (r *UserRepo) UpdateTier(userID string, tier string) error {
	now := time.Now().UTC().Format(time.RFC3339)
	_, err := r.db.Exec(
		`UPDATE users SET tier = ?, updated_at = ? WHERE id = ?`,
		tier, now, userID,
	)
	return err
}

// GetUsersDueForNudge returns users who have daily reminder on, a push token, haven't been nudged today, and whose reminder time matches the current hour:minute (server local).
func (r *UserRepo) GetUsersDueForNudge(now time.Time) ([]*domain.User, error) {
	today := now.Format("2006-01-02")
	hm := now.Format("15:04")
	rows, err := r.db.Query(
		`SELECT `+userCols+` FROM users WHERE daily_reminder_enabled = 1 AND push_token IS NOT NULL AND TRIM(push_token) != '' AND (last_nudge_sent_at IS NULL OR last_nudge_sent_at < ?) AND daily_reminder_time = ?`,
		today, hm,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var list []*domain.User
	for rows.Next() {
		var u domain.User
		var pushToken, lastNudge sql.NullString
		if err := rows.Scan(&u.ID, &u.Email, &u.PasswordHash, &u.Tier, &u.CreatedAt, &u.UpdatedAt,
			&u.DailyReminderEnabled, &u.DailyReminderTime, &pushToken, &lastNudge); err != nil {
			return nil, err
		}
		u.PushToken = pushToken.String
		u.LastNudgeSentAt = lastNudge.String
		list = append(list, &u)
	}
	return list, rows.Err()
}

func (r *UserRepo) MarkNudgeSent(userID string, date string) error {
	now := time.Now().UTC().Format(time.RFC3339)
	_, err := r.db.Exec(
		`UPDATE users SET last_nudge_sent_at = ?, updated_at = ? WHERE id = ?`,
		date, now, userID,
	)
	return err
}

func boolToInt(b bool) int {
	if b {
		return 1
	}
	return 0
}

func now() string { return time.Now().UTC().Format(time.RFC3339) }

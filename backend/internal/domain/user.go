package domain

// User is the core user entity. No framework or infra dependencies.
type User struct {
	ID                   string
	Email                string
	PasswordHash         string
	Tier                 string // "free" | "premium"
	CreatedAt            string
	UpdatedAt            string
	DailyReminderEnabled bool   // daily push nudge on/off
	DailyReminderTime    string // "09:00" (HH:MM)
	PushToken            string // Expo push token
	LastNudgeSentAt      string // YYYY-MM-DD, when we last sent the daily nudge
}

package usecase

import (
	"log"
	"time"

	"aether/backend/internal/domain"
)

// PushSender sends a push notification to an Expo token. Implemented by pkg/push.
// goalID is optional; when set, the app can open that goal when the user taps the notification.
type PushSender interface {
	Send(token, title, body string, goalID string) error
}

// NotificationUseCase handles notification preferences and daily nudge sending.
type NotificationUseCase struct {
	userRepo    UserRepository
	goalRepo    GoalRepository
	subtaskRepo SubtaskRepository
	pushSender  PushSender
}

// NewNotificationUseCase returns a new NotificationUseCase.
func NewNotificationUseCase(userRepo UserRepository, goalRepo GoalRepository, subtaskRepo SubtaskRepository, pushSender PushSender) *NotificationUseCase {
	return &NotificationUseCase{
		userRepo:    userRepo,
		goalRepo:    goalRepo,
		subtaskRepo: subtaskRepo,
		pushSender:  pushSender,
	}
}

// NotificationPrefs is the API shape for GET/PATCH notification preferences.
type NotificationPrefs struct {
	DailyReminderEnabled bool   `json:"daily_reminder_enabled"`
	DailyReminderTime    string `json:"daily_reminder_time"` // "09:00"
}

// GetNotificationPrefs returns the user's notification preferences.
func (uc *NotificationUseCase) GetNotificationPrefs(userID string) (*NotificationPrefs, error) {
	u, err := uc.userRepo.GetByID(userID)
	if err != nil || u == nil {
		return nil, err
	}
	return &NotificationPrefs{
		DailyReminderEnabled: u.DailyReminderEnabled,
		DailyReminderTime:    u.DailyReminderTime,
	}, nil
}

// UpdateNotificationPrefsInput for PATCH.
type UpdateNotificationPrefsInput struct {
	DailyReminderEnabled *bool   `json:"daily_reminder_enabled"`
	DailyReminderTime    *string `json:"daily_reminder_time"`
	PushToken            *string `json:"push_token"`
}

// UpdateNotificationPrefs updates the user's notification preferences. If push_token is provided it is stored.
func (uc *NotificationUseCase) UpdateNotificationPrefs(userID string, in UpdateNotificationPrefsInput) (*NotificationPrefs, error) {
	u, err := uc.userRepo.GetByID(userID)
	if err != nil || u == nil {
		return nil, err
	}
	enabled := u.DailyReminderEnabled
	reminderTime := u.DailyReminderTime
	if in.DailyReminderEnabled != nil {
		enabled = *in.DailyReminderEnabled
	}
	if in.DailyReminderTime != nil {
		reminderTime = *in.DailyReminderTime
	}
	if err := uc.userRepo.UpdateNotificationPrefs(userID, enabled, reminderTime, in.PushToken); err != nil {
		return nil, err
	}
	return &NotificationPrefs{
		DailyReminderEnabled: enabled,
		DailyReminderTime:    reminderTime,
	}, nil
}

// RunDailyNudges finds users due for their daily nudge at the given time, computes the smart-pick message, sends one push per user, and marks nudge sent.
func (uc *NotificationUseCase) RunDailyNudges(now time.Time) {
	users, err := uc.userRepo.GetUsersDueForNudge(now)
	if err != nil {
		log.Printf("[RunDailyNudges] GetUsersDueForNudge: %v", err)
		return
	}
	today := now.Format("2006-01-02")
	for _, u := range users {
		if u.PushToken == "" {
			continue
		}
		msg, goalID := uc.smartPickMessage(u.ID, today)
		if msg == "" {
			continue
		}
		if err := uc.pushSender.Send(u.PushToken, "Aether", msg, goalID); err != nil {
			log.Printf("[RunDailyNudges] send to user %s: %v", u.ID, err)
			continue
		}
		if err := uc.userRepo.MarkNudgeSent(u.ID, today); err != nil {
			log.Printf("[RunDailyNudges] MarkNudgeSent %s: %v", u.ID, err)
		}
	}
}

// smartPickMessage returns the one daily nudge message and optional goalID for deep link.
func (uc *NotificationUseCase) smartPickMessage(userID string, today string) (message string, goalID string) {
	goals, err := uc.goalRepo.ListByUserID(userID)
	if err != nil || len(goals) == 0 {
		return "", ""
	}
	type goalPending struct {
		goal    *domain.Goal
		pending int
	}
	var list []goalPending
	for _, g := range goals {
		subs, _ := uc.subtaskRepo.ListByGoalID(g.ID)
		var pending int
		for _, s := range subs {
			if s.Status != "done" {
				pending++
			}
		}
		list = append(list, goalPending{goal: g, pending: pending})
	}

	tomorrow := addDay(today, 1)

	// Rule 1: almost done — exactly 1 task left on any goal
	for _, gp := range list {
		if gp.pending == 1 {
			title := gp.goal.TitleFull
			if title == "" {
				title = gp.goal.Title
			}
			return "1 task left on " + title + ".", gp.goal.ID
		}
	}

	// Rule 2: due today or tomorrow
	for _, gp := range list {
		if gp.pending == 0 {
			continue
		}
		if gp.goal.TargetDate == today {
			title := gp.goal.TitleFull
			if title == "" {
				title = gp.goal.Title
			}
			return title + " is due today — " + itoa(gp.pending) + " tasks left.", gp.goal.ID
		}
		if gp.goal.TargetDate == tomorrow {
			title := gp.goal.TitleFull
			if title == "" {
				title = gp.goal.Title
			}
			return title + " is due tomorrow — " + itoa(gp.pending) + " tasks left.", gp.goal.ID
		}
	}

	// Rule 3: default — goals with tasks due in next 7 days (no specific goalID)
	var goalsWithDue, totalPending int
	for _, gp := range list {
		if gp.pending == 0 {
			continue
		}
		if dateInNext7(today, gp.goal.TargetDate) {
			goalsWithDue++
			totalPending += gp.pending
		}
	}
	if goalsWithDue > 0 && totalPending > 0 {
		return "Today: " + itoa(goalsWithDue) + " goals with tasks due, " + itoa(totalPending) + " tasks in total.", ""
	}

	return "", ""
}

func addDay(ymd string, days int) string {
	t, err := time.Parse("2006-01-02", ymd)
	if err != nil {
		return ymd
	}
	return t.AddDate(0, 0, days).Format("2006-01-02")
}

func dateInNext7(today, target string) bool {
	if target < today {
		return false
	}
	tToday, _ := time.Parse("2006-01-02", today)
	tTarget, err := time.Parse("2006-01-02", target)
	if err != nil {
		return false
	}
	diff := tTarget.Sub(tToday)
	return diff >= 0 && diff <= 7*24*time.Hour
}

func itoa(n int) string {
	if n <= 0 {
		return "0"
	}
	var b [12]byte
	i := len(b) - 1
	for n > 0 {
		b[i] = byte('0' + n%10)
		n /= 10
		i--
	}
	return string(b[i+1:])
}

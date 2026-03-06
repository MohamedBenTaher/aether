package gin

import (
	"net/http"
	"regexp"

	"aether/backend/internal/usecase"
	"github.com/gin-gonic/gin"
)

// NotificationHandlers handle GET/PATCH /me/notification-preferences.
type NotificationHandlers struct {
	uc *usecase.NotificationUseCase
}

// NewNotificationHandlers returns new NotificationHandlers.
func NewNotificationHandlers(uc *usecase.NotificationUseCase) *NotificationHandlers {
	return &NotificationHandlers{uc: uc}
}

var timeHM = regexp.MustCompile(`^([01]?\d|2[0-3]):([0-5]\d)$`)

// GetNotificationPrefs GET /me/notification-preferences
func (h *NotificationHandlers) GetNotificationPrefs(c *gin.Context) {
	userID := GetUserID(c)
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	prefs, err := h.uc.GetNotificationPrefs(userID)
	if err != nil {
		respondErr(c, err)
		return
	}
	c.JSON(http.StatusOK, prefs)
}

// UpdateNotificationPrefs PATCH /me/notification-preferences
func (h *NotificationHandlers) UpdateNotificationPrefs(c *gin.Context) {
	userID := GetUserID(c)
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	var body usecase.UpdateNotificationPrefsInput
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request"})
		return
	}
	if body.DailyReminderTime != nil && !timeHM.MatchString(*body.DailyReminderTime) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "daily_reminder_time must be HH:MM"})
		return
	}
	prefs, err := h.uc.UpdateNotificationPrefs(userID, body)
	if err != nil {
		respondErr(c, err)
		return
	}
	c.JSON(http.StatusOK, prefs)
}

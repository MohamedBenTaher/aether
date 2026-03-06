package gin

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"io"
	"net/http"

	"aether/backend/internal/usecase"
	"github.com/gin-gonic/gin"
)

// LemonWebhookHandlers handle POST /webhooks/lemon (Lemon Squeezy subscription events).
type LemonWebhookHandlers struct {
	userRepo   usecase.UserRepository
	webhookSecret string
}

// NewLemonWebhookHandlers returns new LemonWebhookHandlers.
func NewLemonWebhookHandlers(userRepo usecase.UserRepository, webhookSecret string) *LemonWebhookHandlers {
	return &LemonWebhookHandlers{userRepo: userRepo, webhookSecret: webhookSecret}
}

// lemonWebhookPayload is the top-level structure of Lemon Squeezy webhook body.
type lemonWebhookPayload struct {
	Meta struct {
		EventName  string                 `json:"event_name"`
		CustomData map[string]interface{} `json:"custom_data"`
	} `json:"meta"`
}

func (h *LemonWebhookHandlers) verifySignature(signature string, body []byte) bool {
	if h.webhookSecret == "" || signature == "" {
		return false
	}
	mac := hmac.New(sha256.New, []byte(h.webhookSecret))
	mac.Write(body)
	expected := hex.EncodeToString(mac.Sum(nil))
	return hmac.Equal([]byte(signature), []byte(expected))
}

func (h *LemonWebhookHandlers) getUserIDFromCustomData(custom map[string]interface{}) string {
	if custom == nil {
		return ""
	}
	v, ok := custom["user_id"]
	if !ok {
		return ""
	}
	switch s := v.(type) {
	case string:
		return s
	default:
		return ""
	}
}

// LemonWebhook POST /webhooks/lemon — receives Lemon Squeezy events and updates user tier.
func (h *LemonWebhookHandlers) LemonWebhook(c *gin.Context) {
	body, err := io.ReadAll(c.Request.Body)
	if err != nil {
		c.Status(http.StatusBadRequest)
		return
	}
	signature := c.GetHeader("X-Signature")
	if !h.verifySignature(signature, body) {
		c.Status(http.StatusUnauthorized)
		return
	}
	var payload lemonWebhookPayload
	if err := json.Unmarshal(body, &payload); err != nil {
		c.Status(http.StatusBadRequest)
		return
	}
	userID := h.getUserIDFromCustomData(payload.Meta.CustomData)
	if userID == "" {
		c.JSON(http.StatusOK, gin.H{"ok": true})
		return
	}
	event := payload.Meta.EventName
	switch event {
	case "order_created", "subscription_created", "subscription_updated", "subscription_resumed":
		_ = h.userRepo.UpdateTier(userID, "pro")
	case "subscription_cancelled", "subscription_expired", "subscription_paused":
		_ = h.userRepo.UpdateTier(userID, "free")
	default:
		// Ignore other events (e.g. license_key_created)
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

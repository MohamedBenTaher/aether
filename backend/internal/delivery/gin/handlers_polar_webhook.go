package gin

import (
	"encoding/json"
	"io"
	"net/http"

	"aether/backend/internal/usecase"
	"github.com/gin-gonic/gin"
	standardwebhooks "github.com/standard-webhooks/standard-webhooks/libraries/go"
)

// PolarWebhookHandlers handle POST /webhooks/polar (Polar subscription / checkout events).
// Polar uses the Standard Webhooks signing scheme (whsec_… secrets in dashboard).
type PolarWebhookHandlers struct {
	userRepo usecase.UserRepository
	secret   string
}

// NewPolarWebhookHandlers returns new PolarWebhookHandlers.
func NewPolarWebhookHandlers(userRepo usecase.UserRepository, webhookSecret string) *PolarWebhookHandlers {
	return &PolarWebhookHandlers{userRepo: userRepo, secret: webhookSecret}
}

type polarWebhookEnvelope struct {
	Type string          `json:"type"`
	Data json.RawMessage `json:"data"`
}

// polarExternalUserID extracts our app user id from Polar webhook `data` (subscription / customer shapes vary by event).
func polarExternalUserID(data json.RawMessage) string {
	var m map[string]interface{}
	if err := json.Unmarshal(data, &m); err != nil || m == nil {
		return ""
	}
	if s, ok := m["external_customer_id"].(string); ok && s != "" {
		return s
	}
	c, ok := m["customer"].(map[string]interface{})
	if !ok {
		return ""
	}
	if s, ok := c["external_id"].(string); ok && s != "" {
		return s
	}
	if s, ok := c["external_customer_id"].(string); ok && s != "" {
		return s
	}
	return ""
}

func polarSubscriptionStatus(data json.RawMessage) string {
	var m map[string]interface{}
	if err := json.Unmarshal(data, &m); err != nil || m == nil {
		return ""
	}
	s, _ := m["status"].(string)
	return s
}

// PolarWebhook POST /webhooks/polar
func (h *PolarWebhookHandlers) PolarWebhook(c *gin.Context) {
	if h.secret == "" {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "polar webhook not configured"})
		return
	}
	body, err := io.ReadAll(c.Request.Body)
	if err != nil {
		c.Status(http.StatusBadRequest)
		return
	}
	wh, err := standardwebhooks.NewWebhook(h.secret)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "invalid webhook secret format (expected whsec_… from Polar)"})
		return
	}
	if err := wh.Verify(body, c.Request.Header); err != nil {
		c.Status(http.StatusUnauthorized)
		return
	}
	var env polarWebhookEnvelope
	if err := json.Unmarshal(body, &env); err != nil {
		c.Status(http.StatusBadRequest)
		return
	}
	userID := polarExternalUserID(env.Data)
	if userID == "" {
		c.JSON(http.StatusOK, gin.H{"ok": true})
		return
	}

	switch env.Type {
	case "subscription.active", "subscription.uncanceled":
		_ = h.userRepo.UpdateTier(userID, "pro")
	case "subscription.created":
		// Created may be incomplete until payment; `subscription.active` is authoritative.
		if polarSubscriptionStatus(env.Data) == "active" {
			_ = h.userRepo.UpdateTier(userID, "pro")
		}
	case "subscription.updated":
		// Do not downgrade on `canceled` alone — Polar may keep access until period end; `revoked` ends access.
		switch polarSubscriptionStatus(env.Data) {
		case "active", "trialing":
			_ = h.userRepo.UpdateTier(userID, "pro")
		case "revoked":
			_ = h.userRepo.UpdateTier(userID, "free")
		}
	case "subscription.revoked":
		_ = h.userRepo.UpdateTier(userID, "free")
	default:
		// checkout.*, order.*, etc. — tier updates driven by subscription lifecycle
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

package gin

import (
	"bytes"
	"encoding/json"
	"net/http"
	"strings"

	"aether/backend/internal/usecase"
	"github.com/gin-gonic/gin"
)

// PolarCheckoutConfig holds Polar API settings for hosted checkout.
type PolarCheckoutConfig struct {
	AccessToken   string
	ProProductID  string
	APIBaseURL    string // e.g. https://api.polar.sh or https://sandbox-api.polar.sh
}

// MeHandlers handle GET /me and GET /me/checkout.
type MeHandlers struct {
	userRepo usecase.UserRepository
	polar    PolarCheckoutConfig
}

// NewMeHandlers returns new MeHandlers.
func NewMeHandlers(userRepo usecase.UserRepository, polar PolarCheckoutConfig) *MeHandlers {
	return &MeHandlers{userRepo: userRepo, polar: polar}
}

// GetMe GET /me — returns current user id, email, tier (for refetch after checkout).
func (h *MeHandlers) GetMe(c *gin.Context) {
	userID := GetUserID(c)
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	u, err := h.userRepo.GetByID(userID)
	if err != nil || u == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "user not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"id":    u.ID,
		"email": u.Email,
		"tier":  u.Tier,
	})
}

// CreateCheckout GET /me/checkout?plan=pro — returns Polar hosted checkout URL.
func (h *MeHandlers) CreateCheckout(c *gin.Context) {
	userID := GetUserID(c)
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	plan := c.Query("plan")
	if plan != "pro" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "plan must be 'pro'"})
		return
	}
	if h.polar.AccessToken == "" || h.polar.ProProductID == "" {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "checkout not configured"})
		return
	}
	u, err := h.userRepo.GetByID(userID)
	if err != nil || u == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "user not found"})
		return
	}
	body := map[string]interface{}{
		"products":             []string{h.polar.ProProductID},
		"external_customer_id": userID,
		"customer_email":       u.Email,
	}
	bodyBytes, err := json.Marshal(body)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to encode checkout"})
		return
	}
	base := strings.TrimSpace(h.polar.APIBaseURL)
	if base == "" {
		base = "https://api.polar.sh"
	}
	base = strings.TrimSuffix(base, "/")
	req, err := http.NewRequest(http.MethodPost, base+"/v1/checkouts/", bytes.NewReader(bodyBytes))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create checkout request"})
		return
	}
	req.Header.Set("Authorization", "Bearer "+h.polar.AccessToken)
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		c.JSON(http.StatusBadGateway, gin.H{"error": "checkout service unavailable"})
		return
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusCreated && resp.StatusCode != http.StatusOK {
		c.JSON(http.StatusBadGateway, gin.H{"error": "checkout creation failed"})
		return
	}

	var raw map[string]interface{}
	if err := json.NewDecoder(resp.Body).Decode(&raw); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "invalid checkout response"})
		return
	}
	url := polarExtractCheckoutURL(raw)
	if url == "" {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "invalid checkout response"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"url": url})
}

func polarExtractCheckoutURL(raw map[string]interface{}) string {
	if u, ok := raw["url"].(string); ok && u != "" {
		return u
	}
	if ch, ok := raw["checkout"].(map[string]interface{}); ok {
		if u, ok := ch["url"].(string); ok && u != "" {
			return u
		}
	}
	return ""
}

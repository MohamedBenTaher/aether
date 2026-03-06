package gin

import (
	"bytes"
	"encoding/json"
	"net/http"

	"aether/backend/internal/usecase"
	"github.com/gin-gonic/gin"
)

// MeHandlers handle GET /me and GET /me/checkout.
type MeHandlers struct {
	userRepo usecase.UserRepository
	config   MeConfig
}

// MeConfig provides Lemon Squeezy and app config for checkout.
type MeConfig interface {
	LemonSqueezyAPIKey() string
	LemonSqueezyStoreID() string
	LemonSqueezyVariantID() string
}

// NewMeHandlers returns new MeHandlers.
func NewMeHandlers(userRepo usecase.UserRepository, config MeConfig) *MeHandlers {
	return &MeHandlers{userRepo: userRepo, config: config}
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

// CreateCheckout GET /me/checkout?plan=pro — returns Lemon Squeezy checkout URL with user_id in custom_data.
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
	apiKey := h.config.LemonSqueezyAPIKey()
	storeID := h.config.LemonSqueezyStoreID()
	variantID := h.config.LemonSqueezyVariantID()
	if apiKey == "" || storeID == "" || variantID == "" {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "checkout not configured"})
		return
	}

	body := map[string]interface{}{
		"data": map[string]interface{}{
			"type": "checkouts",
			"attributes": map[string]interface{}{
				"checkout_data": map[string]interface{}{
					"custom": map[string]string{
						"user_id": userID,
					},
				},
			},
			"relationships": map[string]interface{}{
				"store": map[string]interface{}{
					"data": map[string]string{"type": "stores", "id": storeID},
				},
				"variant": map[string]interface{}{
					"data": map[string]string{"type": "variants", "id": variantID},
				},
			},
		},
	}
	bodyBytes, _ := json.Marshal(body)
	req, err := http.NewRequest(http.MethodPost, "https://api.lemonsqueezy.com/v1/checkouts", bytes.NewReader(bodyBytes))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create checkout request"})
		return
	}
	req.Header.Set("Authorization", "Bearer "+apiKey)
	req.Header.Set("Content-Type", "application/vnd.api+json")
	req.Header.Set("Accept", "application/vnd.api+json")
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
	var result struct {
		Data struct {
			Attributes struct {
				URL string `json:"url"`
			} `json:"attributes"`
		} `json:"data"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil || result.Data.Attributes.URL == "" {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "invalid checkout response"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"url": result.Data.Attributes.URL})
}

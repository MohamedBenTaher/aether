package gin

import (
	"net/http"

	"aether/backend/internal/usecase"
	"github.com/gin-gonic/gin"
)

// SkillsMapHandlers handle GET /me/skills-map and GET /me/skills-map/suggestions.
type SkillsMapHandlers struct {
	uc *usecase.SkillsMapUseCase
}

// NewSkillsMapHandlers returns new SkillsMapHandlers.
func NewSkillsMapHandlers(uc *usecase.SkillsMapUseCase) *SkillsMapHandlers {
	return &SkillsMapHandlers{uc: uc}
}

// GetMap GET /me/skills-map
func (h *SkillsMapHandlers) GetMap(c *gin.Context) {
	userID := GetUserID(c)
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	ctx := c.Request.Context()
	resp, err := h.uc.GetMap(ctx, userID)
	if err != nil {
		respondErr(c, err)
		return
	}
	c.JSON(http.StatusOK, resp)
}

// GetSuggestions GET /me/skills-map/suggestions
func (h *SkillsMapHandlers) GetSuggestions(c *gin.Context) {
	userID := GetUserID(c)
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	ctx := c.Request.Context()
	resp, err := h.uc.GetSuggestions(ctx, userID)
	if err != nil {
		respondErr(c, err)
		return
	}
	c.JSON(http.StatusOK, resp)
}

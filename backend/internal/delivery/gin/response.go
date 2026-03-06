package gin

import (
	"log"
	"net/http"

	"aether/backend/internal/usecase"
	"github.com/gin-gonic/gin"
)

func jsonError(c *gin.Context, code int, message string) {
	c.JSON(code, gin.H{"error": message})
}

func jsonErrorCode(c *gin.Context, code int, message, errCode string) {
	c.JSON(code, gin.H{"error": message, "code": errCode})
}

func respondErr(c *gin.Context, err error) {
	switch {
	case err == usecase.ErrInvalidCredentials:
		jsonError(c, http.StatusUnauthorized, "invalid credentials")
	case err == usecase.ErrEmailExists:
		jsonErrorCode(c, http.StatusConflict, "email already exists", "EMAIL_EXISTS")
	case err == usecase.ErrGoalNotFound:
		jsonError(c, http.StatusNotFound, "goal not found")
	case err == usecase.ErrSubtaskNotFound:
		jsonError(c, http.StatusNotFound, "subtask not found")
	case err == usecase.ErrPlanNotFound:
		jsonError(c, http.StatusNotFound, "plan not found")
	case err == usecase.ErrAINotConfigured:
		jsonError(c, http.StatusServiceUnavailable, "AI plan generation is not configured")
	default:
		log.Printf("[ERROR] %s %s: %v", c.Request.Method, c.Request.URL.Path, err)
		jsonError(c, http.StatusInternalServerError, "internal error")
	}
}

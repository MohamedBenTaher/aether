package gin

import (
	"net/http"

	"aether/backend/internal/usecase"
	"github.com/gin-gonic/gin"
)

// AuthHandlers ...
type AuthHandlers struct {
	uc *usecase.AuthUseCase
}

// NewAuthHandlers ...
func NewAuthHandlers(uc *usecase.AuthUseCase) *AuthHandlers {
	return &AuthHandlers{uc: uc}
}

type registerReq struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=8"`
}

type loginReq struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type authResp struct {
	Token string     `json:"token"`
	User  userResp   `json:"user"`
}

type userResp struct {
	ID    string `json:"id"`
	Email string `json:"email"`
	Tier  string `json:"tier"`
}

// Register POST /auth/register
func (h *AuthHandlers) Register(c *gin.Context) {
	var req registerReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request"})
		return
	}
	user, token, err := h.uc.Register(usecase.RegisterInput{Email: req.Email, Password: req.Password})
	if err != nil {
		respondErr(c, err)
		return
	}
	c.JSON(http.StatusCreated, authResp{
		Token: token,
		User:  userResp{ID: user.ID, Email: user.Email, Tier: user.Tier},
	})
}

// Login POST /auth/login
func (h *AuthHandlers) Login(c *gin.Context) {
	var req loginReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request"})
		return
	}
	user, token, err := h.uc.Login(usecase.LoginInput{Email: req.Email, Password: req.Password})
	if err != nil {
		respondErr(c, err)
		return
	}
	c.JSON(http.StatusOK, authResp{
		Token: token,
		User:  userResp{ID: user.ID, Email: user.Email, Tier: user.Tier},
	})
}

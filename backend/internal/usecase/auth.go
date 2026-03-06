package usecase

import (
	"errors"
	"time"

	"aether/backend/internal/domain"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
)

var (
	ErrInvalidCredentials = errors.New("invalid credentials")
	ErrEmailExists        = errors.New("email already exists")
)

// AuthUseCase handles register and login.
type AuthUseCase struct {
	userRepo UserRepository
	jwtSecret []byte
}

// NewAuthUseCase returns a new AuthUseCase.
func NewAuthUseCase(userRepo UserRepository, jwtSecret []byte) *AuthUseCase {
	return &AuthUseCase{userRepo: userRepo, jwtSecret: jwtSecret}
}

// RegisterInput for registration.
type RegisterInput struct {
	Email    string
	Password string
}

// Register creates a user and returns a token. Returns ErrEmailExists if email is taken.
func (uc *AuthUseCase) Register(in RegisterInput) (user *domain.User, token string, err error) {
	existing, _ := uc.userRepo.GetByEmail(in.Email)
	if existing != nil {
		return nil, "", ErrEmailExists
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(in.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, "", err
	}
	now := time.Now().UTC().Format(time.RFC3339)
	u := &domain.User{
		ID:           uuid.New().String(),
		Email:        in.Email,
		PasswordHash: string(hash),
		Tier:         "free",
		CreatedAt:    now,
		UpdatedAt:    now,
	}
	if err := uc.userRepo.Create(u); err != nil {
		return nil, "", err
	}
	token, err = uc.buildJWT(u.ID, u.Email, u.Tier)
	if err != nil {
		return nil, "", err
	}
	return u, token, nil
}

// LoginInput for login.
type LoginInput struct {
	Email    string
	Password string
}

// Login returns user and token or ErrInvalidCredentials.
func (uc *AuthUseCase) Login(in LoginInput) (user *domain.User, token string, err error) {
	u, err := uc.userRepo.GetByEmail(in.Email)
	if err != nil || u == nil {
		return nil, "", ErrInvalidCredentials
	}
	if err := bcrypt.CompareHashAndPassword([]byte(u.PasswordHash), []byte(in.Password)); err != nil {
		return nil, "", ErrInvalidCredentials
	}
	token, err = uc.buildJWT(u.ID, u.Email, u.Tier)
	if err != nil {
		return nil, "", err
	}
	return u, token, nil
}

type jwtClaims struct {
	UserID string `json:"user_id"`
	Email  string `json:"email"`
	Tier   string `json:"tier"`
	jwt.RegisteredClaims
}

func (uc *AuthUseCase) buildJWT(userID, email, tier string) (string, error) {
	claims := jwtClaims{
		UserID: userID,
		Email:  email,
		Tier:   tier,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(24 * time.Hour)),
			IssuedAt: jwt.NewNumericDate(time.Now()),
			Subject:  userID,
		},
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(uc.jwtSecret)
}

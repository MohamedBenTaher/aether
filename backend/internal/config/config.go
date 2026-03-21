package config

import (
	"os"
	"strconv"
)

// Config holds environment-based configuration. No secrets in code.
type Config struct {
	Port       int    // HTTP server port
	DBPath     string // SQLite file path
	JWTSecret  string // Secret for signing JWTs
	GroqAPIKey string // Optional; for AI plan generation

	// Polar (https://polar.sh) — checkout + webhooks
	PolarAccessToken   string
	PolarProProductID  string
	PolarAPIBaseURL    string
	PolarWebhookSecret string
}

// Load reads config from environment variables.
func Load() Config {
	port := 8080
	if p := os.Getenv("PORT"); p != "" {
		if v, err := strconv.Atoi(p); err == nil {
			port = v
		}
	}
	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "data/aether.db"
	}
	return Config{
		Port:               port,
		DBPath:             dbPath,
		JWTSecret:          os.Getenv("JWT_SECRET"),
		GroqAPIKey:         os.Getenv("GROQ_API_KEY"),
		PolarAccessToken:   os.Getenv("POLAR_ACCESS_TOKEN"),
		PolarProProductID:  os.Getenv("POLAR_PRO_PRODUCT_ID"),
		PolarAPIBaseURL:    os.Getenv("POLAR_API_BASE_URL"),
		PolarWebhookSecret: os.Getenv("POLAR_WEBHOOK_SECRET"),
	}
}

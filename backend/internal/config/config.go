package config

import (
	"os"
	"strconv"
)

// Config holds environment-based configuration. No secrets in code.
type Config struct {
	Port                    int    // HTTP server port
	DBPath                  string // SQLite file path
	JWTSecret               string // Secret for signing JWTs
	GroqAPIKey              string // Optional; for AI plan generation
	LemonSqueezyAPIKey      string // Optional; for creating checkouts
	LemonSqueezyStoreID     string // Lemon Squeezy store ID
	LemonSqueezyVariantID   string // Pro plan variant ID
	LemonSqueezyWebhookSecret string // For verifying webhook signatures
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
		Port:                    port,
		DBPath:                  dbPath,
		JWTSecret:               os.Getenv("JWT_SECRET"),
		GroqAPIKey:              os.Getenv("GROQ_API_KEY"),
		LemonSqueezyAPIKey:      os.Getenv("LEMON_SQUEEZY_API_KEY"),
		LemonSqueezyStoreID:     os.Getenv("LEMON_SQUEEZY_STORE_ID"),
		LemonSqueezyVariantID:   os.Getenv("LEMON_SQUEEZY_VARIANT_ID"),
		LemonSqueezyWebhookSecret: os.Getenv("LEMON_SQUEEZY_WEBHOOK_SECRET"),
	}
}

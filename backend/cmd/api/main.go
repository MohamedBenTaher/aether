package main

import (
	"embed"
	"fmt"
	"log"
	"os"
	"strings"
	"time"

	"github.com/joho/godotenv"

	"aether/backend/internal/config"
	"aether/backend/internal/delivery/gin"
	"aether/backend/internal/repository/sqlite"
	"aether/backend/internal/usecase"
	"aether/backend/pkg/ai"
	"aether/backend/pkg/ai/groq"
	"aether/backend/pkg/push"
)

// lemonConfigAdapter implements gin.MeConfig for Lemon Squeezy checkout.
type lemonConfigAdapter struct {
	apiKey    string
	storeID   string
	variantID string
}

func (c *lemonConfigAdapter) LemonSqueezyAPIKey() string    { return c.apiKey }
func (c *lemonConfigAdapter) LemonSqueezyStoreID() string  { return c.storeID }
func (c *lemonConfigAdapter) LemonSqueezyVariantID() string { return c.variantID }

//go:embed migrations/*.sql
var migrationsFS embed.FS

func main() {
	_ = godotenv.Load() // load .env from current directory if present
	cfg := config.Load()
	if cfg.JWTSecret == "" {
		log.Fatal("JWT_SECRET is required")
	}

	db, err := sqlite.Open(cfg.DBPath)
	if err != nil {
		log.Fatalf("open db: %v", err)
	}
	defer db.Close()

	for _, name := range []string{"migrations/001_initial.up.sql", "migrations/002_difficulty_feedback.up.sql", "migrations/003_subtask_duration.up.sql", "migrations/004_goal_description.up.sql", "migrations/005_goal_title_full.up.sql", "migrations/006_subtask_general_description_steps.up.sql", "migrations/007_subtask_estimated_difficulty.up.sql", "migrations/008_goal_soft_delete.up.sql", "migrations/009_notification_prefs.up.sql", "migrations/010_goal_icon.up.sql", "migrations/011_subtask_scheduled.up.sql"} {
		up, err := migrationsFS.ReadFile(name)
		if err != nil {
			log.Fatalf("read migration %s: %v", name, err)
		}
		if err := sqlite.Migrate(db, string(up)); err != nil {
			// Idempotent: column may already exist from a previous run (SQLite has no ADD COLUMN IF NOT EXISTS)
			if strings.Contains(err.Error(), "duplicate column name") {
				log.Printf("migrate %s: already applied, skipping (%v)", name, err)
				continue
			}
			log.Fatalf("migrate %s: %v", name, err)
		}
	}

	userRepo := sqlite.NewUserRepo(db)
	goalRepo := sqlite.NewGoalRepo(db)
	subtaskRepo := sqlite.NewSubtaskRepo(db)
	planRepo := sqlite.NewPlanRepo(db)

	authUC := usecase.NewAuthUseCase(userRepo, []byte(cfg.JWTSecret))
	goalUC := usecase.NewGoalUseCase(goalRepo)
	subtaskUC := usecase.NewSubtaskUseCase(subtaskRepo, goalRepo)
	var planGenerator ai.PlanGenerator
	var conversationAgent ai.GoalConversationAgent
	var updatePlanAgent ai.UpdatePlanAgent
	var skillsMapAgent ai.SkillsMapAgent
	if cfg.GroqAPIKey != "" {
		groqClient := groq.New(cfg.GroqAPIKey)
		planGenerator = groqClient
		conversationAgent = groqClient
		updatePlanAgent = groqClient
		skillsMapAgent = groqClient
	}
	planUC := usecase.NewPlanUseCase(planRepo, goalRepo, subtaskRepo, planGenerator, updatePlanAgent)
	convUC := usecase.NewGoalConversationUseCase(conversationAgent)
	skillsMapUC := usecase.NewSkillsMapUseCase(goalRepo, subtaskRepo, skillsMapAgent)

	expoPush := push.NewExpoClient()
	notificationUC := usecase.NewNotificationUseCase(userRepo, goalRepo, subtaskRepo, expoPush)
	authHandlers := gin.NewAuthHandlers(authUC)
	goalHandlers := gin.NewGoalHandlers(goalUC, planUC, convUC)
	subtaskHandlers := gin.NewSubtaskHandlers(subtaskUC)
	planHandlers := gin.NewPlanHandlers(planUC)
	notificationHandlers := gin.NewNotificationHandlers(notificationUC)
	skillsMapHandlers := gin.NewSkillsMapHandlers(skillsMapUC)

	lemonMeConfig := &lemonConfigAdapter{
		apiKey:    cfg.LemonSqueezyAPIKey,
		storeID:   cfg.LemonSqueezyStoreID,
		variantID: cfg.LemonSqueezyVariantID,
	}
	meHandlers := gin.NewMeHandlers(userRepo, lemonMeConfig)
	lemonWebhookHandlers := gin.NewLemonWebhookHandlers(userRepo, cfg.LemonSqueezyWebhookSecret)

	authMiddleware := gin.AuthMiddleware([]byte(cfg.JWTSecret))

	router := gin.Router(authHandlers, goalHandlers, subtaskHandlers, planHandlers, notificationHandlers, skillsMapHandlers, meHandlers, lemonWebhookHandlers, authMiddleware)

	addr := fmt.Sprintf(":%d", cfg.Port)
	if port := os.Getenv("PORT"); port != "" {
		addr = ":" + port
	}
	// Daily nudge job: every minute, send smart-pick push to users whose reminder time matches (server local time).
	go func() {
		ticker := time.NewTicker(time.Minute)
		defer ticker.Stop()
		notificationUC.RunDailyNudges(time.Now()) // run once on startup if time matches
		for t := range ticker.C {
			notificationUC.RunDailyNudges(t)
		}
	}()

	log.Printf("listening on %s", addr)
	if err := router.Run(addr); err != nil {
		log.Fatal(err)
	}
}

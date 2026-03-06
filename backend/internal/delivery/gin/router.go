package gin

import (
	"github.com/gin-gonic/gin"
	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"

	"aether/backend/docs"
)

// Router builds the Gin engine and registers routes. All /api/v1 routes under the auth group require JWT.
func Router(
	auth *AuthHandlers,
	goals *GoalHandlers,
	subtasks *SubtaskHandlers,
	plans *PlanHandlers,
	notifications *NotificationHandlers,
	skillsMap *SkillsMapHandlers,
	me *MeHandlers,
	lemonWebhook *LemonWebhookHandlers,
	authMiddleware gin.HandlerFunc,
) *gin.Engine {
	r := gin.Default()
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})
	// Lemon Squeezy webhook (no auth; verified by signature)
	r.POST("/webhooks/lemon", lemonWebhook.LemonWebhook)

	// Spec and UI on separate paths so Gin's router doesn't conflict (catch-all vs static segment).
	r.GET("/swagger/doc.json", func(c *gin.Context) {
		c.Data(200, "application/json", docs.SwaggerJSON)
	})
	r.GET("/swagger-ui/*any", ginSwagger.WrapHandler(swaggerFiles.Handler, ginSwagger.URL("/swagger/doc.json")))

	v1 := r.Group("/api/v1")
	{
		v1.POST("/auth/register", auth.Register)
		v1.POST("/auth/login", auth.Login)

		// Protected routes
		pr := v1.Group("")
		pr.Use(authMiddleware)
		{
			pr.GET("/me", me.GetMe)
			pr.GET("/me/checkout", me.CreateCheckout)

			pr.GET("/me/notification-preferences", notifications.GetNotificationPrefs)
			pr.PATCH("/me/notification-preferences", notifications.UpdateNotificationPrefs)

			pr.GET("/me/skills-map", skillsMap.GetMap)
			pr.GET("/me/skills-map/suggestions", skillsMap.GetSuggestions)

			// Static path before :id so POST /goals/conversation is not matched as /goals/:id
			pr.POST("/goals/conversation", goals.Conversation)
			pr.GET("/goals", goals.List)
			pr.POST("/goals", goals.Create)
			pr.POST("/goals/:id/replan", goals.Replan)
			pr.POST("/goals/:id/update-plan", goals.UpdatePlan)
			pr.GET("/goals/:id", goals.GetByID)
			pr.PATCH("/goals/:id", goals.Update)
			pr.DELETE("/goals/:id", goals.Delete)

			pr.GET("/goals/:id/subtasks", subtasks.ListByGoal)
			pr.POST("/goals/:id/subtasks", subtasks.Create)
			pr.PATCH("/subtasks/:id", subtasks.Update)
			pr.DELETE("/subtasks/:id", subtasks.Delete)

			pr.POST("/plans/generate", plans.Generate)
			pr.GET("/plans/:id", plans.GetByID)
		}
	}
	return r
}

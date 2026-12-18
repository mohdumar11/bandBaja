package main

import (
	"log"
	"net/http"
	"strings"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"github.com/bandbaja/backend/internal/config"
	"github.com/bandbaja/backend/internal/database"
	"github.com/bandbaja/backend/internal/handlers"
)

func main() {
	cfg := config.Load()
	db, err := database.Connect(cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("database connection failed: %v", err)
	}

	handler := &handlers.Handler{DB: db}
	router := gin.Default()

	origins := strings.Split(cfg.CORSOrigins, ",")
	for i := range origins {
		origins[i] = strings.TrimSpace(origins[i])
	}
	router.Use(cors.New(cors.Config{
		AllowOrigins: origins,
		AllowMethods: []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders: []string{"Origin", "Content-Type", "Authorization"},
	}))

	router.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	router.GET("/", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"name":   "BandBaja API",
			"status": "running",
			"health": "/health",
			"halls":  "/api/halls",
		})
	})

	api := router.Group("/api")
	api.GET("/halls", handler.ListHalls)
	api.GET("/halls/:id", handler.GetHall)
	api.GET("/halls/:id/availability", handler.GetAvailability)
	api.PUT("/halls/:id/availability", handler.UpdateAvailability)
	api.POST("/auth/login", handler.LoginOwner)
	api.GET("/owners/:id/entries", handler.ListOwnerEntries)
	api.POST("/owners/:id/entries", handler.CreateOwnerEntry)
	api.PUT("/owners/:id/entries/:entryId", handler.UpdateOwnerEntry)

	log.Printf("BandBaja API listening on port %s", cfg.Port)
	if err := router.Run("0.0.0.0:" + cfg.Port); err != nil {
		log.Fatalf("failed to run server: %v", err)
	}
}

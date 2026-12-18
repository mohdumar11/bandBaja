package config

import (
	"os"
)

type Config struct {
	Port        string
	DatabaseURL string
	CORSOrigins string
}

func Load() Config {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	databaseURL := os.Getenv("DATABASE_URL")
	if databaseURL == "" {
		databaseURL = "sqlite://bandbaja.db"
	}

	corsOrigins := os.Getenv("CORS_ORIGINS")
	if corsOrigins == "" {
		corsOrigins = "http://localhost:3000"
	}

	return Config{Port: port, DatabaseURL: databaseURL, CORSOrigins: corsOrigins}
}

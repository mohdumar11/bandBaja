package database

import (
	"log"
	"strings"

	"github.com/glebarez/sqlite"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"

	"github.com/bandbaja/backend/internal/models"
)

func Connect(databaseURL string) (*gorm.DB, error) {
	var db *gorm.DB
	var err error

	if strings.HasPrefix(databaseURL, "sqlite://") {
		path := strings.TrimPrefix(databaseURL, "sqlite://")
		db, err = gorm.Open(sqlite.Open(path), &gorm.Config{})
	} else {
		db, err = gorm.Open(postgres.Open(databaseURL), &gorm.Config{})
	}

	if err != nil {
		return nil, err
	}

	if err := db.AutoMigrate(
		&models.MarriageHall{},
		&models.Owner{},
		&models.HallAvailability{},
		&models.HallOwnerEntry{},
	); err != nil {
		return nil, err
	}

	if err := db.Migrator().DropTable("hall_enquiries", "amenities", "hall_amenities"); err != nil {
		return nil, err
	}

	log.Println("database connected and migrations applied")
	Seed(db)
	return db, nil
}

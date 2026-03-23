package database

import (
	"fmt"
	"log"

	"student-copilot/pkg/models"

	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

// Database is the global database connection instance
var Database *gorm.DB

// InitDatabase initializes the SQLite database connection and runs migrations
// It creates the database file if it doesn't exist and sets up all required tables
func InitDatabase(dbPath string) error {
	// dbPath is the path to the SQLite database file (e.g., "./school.db")
	db, err := gorm.Open(sqlite.Open(dbPath), &gorm.Config{})
	if err != nil {
		return fmt.Errorf("failed to connect to database: %w", err)
	}

	log.Println("Database connection established successfully")

	// Enable foreign keys in SQLite
	sqlDB, err := db.DB()
	if err != nil {
		return fmt.Errorf("failed to get database instance: %w", err)
	}

	// Execute PRAGMA to enable foreign keys
	if err := sqlDB.Ping(); err != nil {
		return fmt.Errorf("failed to ping database: %w", err)
	}

	// AutoMigrate creates the tables if they don't exist
	// It will also update existing tables if the schema changed
	if err := db.AutoMigrate(&models.Student{}, &models.Mark{}); err != nil {
		return fmt.Errorf("failed to run migrations: %w", err)
	}

	log.Println("Database migrations completed successfully")

	// Set the global database instance
	Database = db
	return nil
}

// GetDB returns the global database connection instance
func GetDB() *gorm.DB {
	return Database
}

// CloseDatabase closes the database connection
func CloseDatabase() error {
	if Database == nil {
		return nil
	}

	sqlDB, err := Database.DB()
	if err != nil {
		return err
	}

	return sqlDB.Close()
}

package config

// AppConfig holds the configuration for the application
// It stores settings for database, server, and other components
type AppConfig struct {
	// Server configuration
	// ServerPort is the port on which the server will listen
	ServerPort string

	// ServerHost is the host address to bind to
	ServerHost string

	// Database configuration
	// DatabasePath is the path to the SQLite database file
	DatabasePath string

	// Environment is the environment the app is running in (dev, prod, test)
	Environment string

	// EnableCORS enables Cross-Origin Resource Sharing
	EnableCORS bool

	// AllowedOrigins lists the origins allowed to access the API
	AllowedOrigins []string
}

// GetDefaultConfig returns the default configuration
// It sets reasonable defaults for development
func GetDefaultConfig() AppConfig {
	// config will hold the default application configuration
	config := AppConfig{
		ServerPort:   ":8080",
		ServerHost:   "0.0.0.0",
		DatabasePath: "./school.db",
		Environment:  "development",
		EnableCORS:   true,
		AllowedOrigins: []string{
			"http://localhost:3000",
			"https://localhost:3000",
		},
	}
	return config
}

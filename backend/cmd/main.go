package main

import (
	"log"

	"student-copilot/pkg/config"
	"student-copilot/pkg/database"
	"student-copilot/pkg/handlers"

	"github.com/gin-gonic/gin"
)

// main is the application entry point
// It initializes the database, sets up routes, and starts the server
func main() {
	// Load default configuration
	cfg := config.GetDefaultConfig()

	log.Println("========================================")
	log.Println("Starting School System Web App")
	log.Println("========================================")

	// Initialize database connection
	log.Println("Initializing database...")
	if err := database.InitDatabase(cfg.DatabasePath); err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}

	// Create Gin router with default middleware
	// Gin is a web framework for Go that provides routing and middleware support
	router := gin.Default()

	// Enable CORS if configured
	if cfg.EnableCORS {
		// corsConfig will hold middleware configuration
		corsConfig := gin.HandlerFunc(func(c *gin.Context) {
			// Allow requests from any of the allowed origins
			c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
			c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
			c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
			c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

			// For preflight requests (OPTIONS method)
			if c.Request.Method == "OPTIONS" {
				c.AbortWithStatus(204)
				return
			}

			c.Next()
		})
		router.Use(corsConfig)
	}

	log.Println("Setting up API routes...")

	// ==================== Student Routes ====================
	// Student endpoints for CRUD operations

	// POST /api/students - Create a new student
	router.POST("/api/students", handlers.CreateStudent)

	// GET /api/students - Get all students (with optional class filter)
	router.GET("/api/students", handlers.GetAllStudents)

	// GET /api/students/:id - Get a specific student by ID
	router.GET("/api/students/:id", handlers.GetStudentByID)

	// PUT /api/students/:id - Update student information
	router.PUT("/api/students/:id", handlers.UpdateStudent)

	// DELETE /api/students/:id - Delete a student record
	router.DELETE("/api/students/:id", handlers.DeleteStudent)

	// GET /api/students/class/:class - Get all students in a specific class
	router.GET("/api/students/class/:class", handlers.GetStudentsByClass)

	// ==================== Marks Routes ====================
	// Marks endpoints for managing student scores

	// POST /api/marks - Create new marks for a student
	router.POST("/api/marks", handlers.CreateMark)

	// GET /api/marks/student/:student_id - Get all marks for a student
	router.GET("/api/marks/student/:student_id", handlers.GetStudentMarks)

	// GET /api/marks/:mark_id - Get specific mark record
	router.GET("/api/marks/:mark_id", handlers.GetMarkByID)

	// PUT /api/marks/:mark_id - Update mark information
	router.PUT("/api/marks/:mark_id", handlers.UpdateMark)

	// DELETE /api/marks/:mark_id - Delete a mark record
	router.DELETE("/api/marks/:mark_id", handlers.DeleteMark)

	// ==================== Dashboard Routes ====================
	// Dashboard endpoints for performance summaries and analytics

	// GET /api/dashboard/class/:class - Get class-wise dashboard with aggregated results
	router.GET("/api/dashboard/class/:class", handlers.GetClassDashboard)

	// GET /api/dashboard/all-classes - Get dashboard for all classes
	router.GET("/api/dashboard/all-classes", handlers.GetAllClassesDashboard)

	// GET /api/dashboard/student/:student_id - Get individual student performance
	router.GET("/api/dashboard/student/:student_id", handlers.GetStudentPerformance)

	// ==================== Health Check ====================
	// Health check endpoint for monitoring

	// GET /api/health - Health check endpoint
	router.GET("/api/health", func(c *gin.Context) {
		// Return success status
		c.JSON(200, gin.H{
			"status":  "ok",
			"message": "School System API is running",
		})
	})

	log.Println("========================================")
	log.Printf("Server listening on %s%s\n", cfg.ServerHost, cfg.ServerPort)
	log.Println("API Documentation:")
	log.Println("  Students API: /api/students")
	log.Println("  Marks API: /api/marks")
	log.Println("  Dashboard API: /api/dashboard")
	log.Println("  Health Check: /api/health")
	log.Println("========================================")

	// Start the HTTP server
	if err := router.Run(cfg.ServerPort); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}

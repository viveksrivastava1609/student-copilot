package handlers

import (
	"log"
	"net/http"
	"strconv"

	"student-copilot/pkg/database"
	"student-copilot/pkg/models"

	"github.com/gin-gonic/gin"
)

// CreateStudentRequest represents the request body for creating a new student
type CreateStudentRequest struct {
	// RollNumber is the unique roll number
	RollNumber string `json:"roll_number" binding:"required"`

	// FirstName is the first name of student
	FirstName string `json:"first_name" binding:"required"`

	// LastName is the last name of student
	LastName string `json:"last_name" binding:"required"`

	// Email is the email address
	Email string `json:"email" binding:"required,email"`

	// PhoneNumber is the contact number
	PhoneNumber string `json:"phone_number"`

	// DateOfBirth is the date of birth (YYYY-MM-DD format)
	DateOfBirth string `json:"date_of_birth" binding:"required"`

	// Class is the class/grade
	Class string `json:"class" binding:"required"`

	// Section is the section
	Section string `json:"section"`

	// Gender is the gender of student
	Gender string `json:"gender"`

	// Address is the residential address
	Address string `json:"address"`

	// ParentName is the parent/guardian name
	ParentName string `json:"parent_name"`

	// ParentPhoneNumber is the parent contact number
	ParentPhoneNumber string `json:"parent_phone_number"`
}

// CreateStudent handles POST request to create a new student
// It validates the input and saves to database
func CreateStudent(c *gin.Context) {
	// req holds the request body data
	var req CreateStudentRequest

	// Bind and validate the JSON request body
	if err := c.ShouldBindJSON(&req); err != nil {
		log.Printf("Invalid request body: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Parse the date of birth string to time.Time
	dob, err := parseDate(req.DateOfBirth)
	if err != nil {
		log.Printf("Invalid date format: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid date format. Use YYYY-MM-DD"})
		return
	}

	// Create new student instance with request data
	student := models.Student{
		RollNumber:        req.RollNumber,
		FirstName:         req.FirstName,
		LastName:          req.LastName,
		Email:             req.Email,
		PhoneNumber:       req.PhoneNumber,
		DateOfBirth:       dob,
		Class:             req.Class,
		Section:           req.Section,
		Gender:            req.Gender,
		Address:           req.Address,
		ParentName:        req.ParentName,
		ParentPhoneNumber: req.ParentPhoneNumber,
	}

	// Save student to database
	if err := database.GetDB().Create(&student).Error; err != nil {
		log.Printf("Error creating student: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create student"})
		return
	}

	log.Printf("Student created successfully: %s (ID: %d)", student.Email, student.ID)
	c.JSON(http.StatusCreated, student)
}

// GetAllStudents handles GET request to retrieve all students
// It supports pagination and filtering by class
func GetAllStudents(c *gin.Context) {
	// students will hold all retrieved student records
	var students []models.Student

	// db is the database query builder instance
	db := database.GetDB()

	// Get class filter from query parameters (optional)
	class := c.Query("class")
	if class != "" {
		// Filter by class if provided
		db = db.Where("class = ?", class)
	}

	// Execute the query to fetch all students
	if err := db.Find(&students).Error; err != nil {
		log.Printf("Error fetching students: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch students"})
		return
	}

	log.Printf("Retrieved %d students", len(students))
	c.JSON(http.StatusOK, gin.H{
		"total": len(students),
		"data":  students,
	})
}

// GetStudentByID handles GET request to retrieve a specific student by ID
func GetStudentByID(c *gin.Context) {
	// studentID is extracted from URL path parameter
	studentID := c.Param("id")

	// student will hold the retrieved student record
	var student models.Student

	// Query database to find student by ID
	if err := database.GetDB().First(&student, studentID).Error; err != nil {
		log.Printf("Student not found: %v", err)
		c.JSON(http.StatusNotFound, gin.H{"error": "Student not found"})
		return
	}

	log.Printf("Retrieved student: %s (ID: %s)", student.Email, studentID)
	c.JSON(http.StatusOK, student)
}

// UpdateStudent handles PUT request to update student information
func UpdateStudent(c *gin.Context) {
	// studentID is extracted from URL path parameter
	studentID := c.Param("id")

	// req holds the updated student data
	var req CreateStudentRequest

	// Bind and validate the JSON request body
	if err := c.ShouldBindJSON(&req); err != nil {
		log.Printf("Invalid request body: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// student will hold the current student record from database
	var student models.Student

	// Fetch existing student
	if err := database.GetDB().First(&student, studentID).Error; err != nil {
		log.Printf("Student not found: %v", err)
		c.JSON(http.StatusNotFound, gin.H{"error": "Student not found"})
		return
	}

	// Parse the date of birth if provided
	if req.DateOfBirth != "" {
		dob, err := parseDate(req.DateOfBirth)
		if err != nil {
			log.Printf("Invalid date format: %v", err)
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid date format. Use YYYY-MM-DD"})
			return
		}
		student.DateOfBirth = dob
	}

	// Update all provided fields
	student.FirstName = req.FirstName
	student.LastName = req.LastName
	student.Email = req.Email
	student.PhoneNumber = req.PhoneNumber
	student.Class = req.Class
	student.Section = req.Section
	student.Gender = req.Gender
	student.Address = req.Address
	student.ParentName = req.ParentName
	student.ParentPhoneNumber = req.ParentPhoneNumber

	// Save updated student to database
	if err := database.GetDB().Save(&student).Error; err != nil {
		log.Printf("Error updating student: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update student"})
		return
	}

	log.Printf("Student updated successfully: %s (ID: %s)", student.Email, studentID)
	c.JSON(http.StatusOK, student)
}

// DeleteStudent handles DELETE request to remove a student record
func DeleteStudent(c *gin.Context) {
	// studentID is extracted from URL path parameter
	studentID := c.Param("id")

	// Delete student by ID (soft delete due to gorm.DeletedAt field)
	if err := database.GetDB().Delete(&models.Student{}, studentID).Error; err != nil {
		log.Printf("Error deleting student: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete student"})
		return
	}

	log.Printf("Student deleted successfully: ID %s", studentID)
	c.JSON(http.StatusOK, gin.H{"message": "Student deleted successfully"})
}

// GetStudentsByClass handles GET request to retrieve all students in a specific class
func GetStudentsByClass(c *gin.Context) {
	// class is extracted from URL path parameter
	class := c.Param("class")

	// students will hold all students in the specified class
	var students []models.Student

	// Query database to find all students in the given class
	if err := database.GetDB().Where("class = ?", class).Find(&students).Error; err != nil {
		log.Printf("Error fetching students by class: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch students"})
		return
	}

	log.Printf("Retrieved %d students from class %s", len(students), class)
	c.JSON(http.StatusOK, gin.H{
		"class": class,
		"total": len(students),
		"data":  students,
	})
}

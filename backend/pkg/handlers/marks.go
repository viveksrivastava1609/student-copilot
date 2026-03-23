package handlers

import (
	"log"
	"net/http"
	"strconv"

	"student-copilot/pkg/database"
	"student-copilot/pkg/models"

	"github.com/gin-gonic/gin"
)

// CreateMarkRequest represents the request body for adding marks to a student
type CreateMarkRequest struct {
	// StudentID is the ID of the student
	StudentID uint `json:"student_id" binding:"required"`

	// Subject is the name of the subject
	Subject string `json:"subject" binding:"required"`

	// FirstTermMarks is the marks from the first term
	FirstTermMarks float64 `json:"first_term_marks" binding:"required"`

	// SecondTermMarks is the marks from the second term
	SecondTermMarks float64 `json:"second_term_marks" binding:"required"`

	// ThirdTermMarks is the marks from the third term (optional)
	ThirdTermMarks float64 `json:"third_term_marks"`

	// MaxMarks is the maximum possible marks for this subject
	MaxMarks float64 `json:"max_marks" binding:"required"`

	// Remarks are any additional remarks about performance
	Remarks string `json:"remarks"`
}

// CreateMark handles POST request to add marks for a student
// It calculates total marks, percentage, and grade automatically
func CreateMark(c *gin.Context) {
	// req holds the request body data
	var req CreateMarkRequest

	// Bind and validate the JSON request body
	if err := c.ShouldBindJSON(&req); err != nil {
		log.Printf("Invalid request body: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Verify that the student exists
	var student models.Student
	if err := database.GetDB().First(&student, req.StudentID).Error; err != nil {
		log.Printf("Student not found: %v", err)
		c.JSON(http.StatusNotFound, gin.H{"error": "Student not found"})
		return
	}

	// Calculate total marks from all terms
	totalMarks := req.FirstTermMarks + req.SecondTermMarks + req.ThirdTermMarks

	// Calculate percentage
	percentage := (totalMarks / req.MaxMarks) * 100

	// Determine grade based on percentage
	grade := calculateGrade(percentage)

	// Create new mark record
	mark := models.Mark{
		StudentID:       req.StudentID,
		Subject:         req.Subject,
		FirstTermMarks:  req.FirstTermMarks,
		SecondTermMarks: req.SecondTermMarks,
		ThirdTermMarks:  req.ThirdTermMarks,
		TotalMarks:      totalMarks,
		MaxMarks:        req.MaxMarks,
		Percentage:      percentage,
		Grade:           grade,
		Remarks:         req.Remarks,
	}

	// Save mark record to database
	if err := database.GetDB().Create(&mark).Error; err != nil {
		log.Printf("Error creating mark: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create mark"})
		return
	}

	log.Printf("Mark created for student %d in subject %s", req.StudentID, req.Subject)
	c.JSON(http.StatusCreated, mark)
}

// GetStudentMarks handles GET request to retrieve all marks for a specific student
func GetStudentMarks(c *gin.Context) {
	// studentID is extracted from URL path parameter
	studentID := c.Param("student_id")

	// marks will hold all mark records for the student
	var marks []models.Mark

	// Query database to fetch all marks for the student
	if err := database.GetDB().Where("student_id = ?", studentID).Find(&marks).Error; err != nil {
		log.Printf("Error fetching marks: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch marks"})
		return
	}

	log.Printf("Retrieved %d marks for student %s", len(marks), studentID)
	c.JSON(http.StatusOK, gin.H{
		"student_id": studentID,
		"total":      len(marks),
		"data":       marks,
	})
}

// GetMarkByID handles GET request to retrieve a specific mark record
func GetMarkByID(c *gin.Context) {
	// markID is extracted from URL path parameter
	markID := c.Param("mark_id")

	// mark will hold the retrieved mark record
	var mark models.Mark

	// Query database to find mark by ID
	if err := database.GetDB().First(&mark, markID).Error; err != nil {
		log.Printf("Mark not found: %v", err)
		c.JSON(http.StatusNotFound, gin.H{"error": "Mark not found"})
		return
	}

	log.Printf("Retrieved mark record: ID %s", markID)
	c.JSON(http.StatusOK, mark)
}

// UpdateMark handles PUT request to update mark information
func UpdateMark(c *gin.Context) {
	// markID is extracted from URL path parameter
	markID := c.Param("mark_id")

	// req holds the updated mark data
	var req CreateMarkRequest

	// Bind and validate the JSON request body
	if err := c.ShouldBindJSON(&req); err != nil {
		log.Printf("Invalid request body: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// mark will hold the current mark record
	var mark models.Mark

	// Fetch existing mark
	if err := database.GetDB().First(&mark, markID).Error; err != nil {
		log.Printf("Mark not found: %v", err)
		c.JSON(http.StatusNotFound, gin.H{"error": "Mark not found"})
		return
	}

	// Update mark fields with new values
	mark.Subject = req.Subject
	mark.FirstTermMarks = req.FirstTermMarks
	mark.SecondTermMarks = req.SecondTermMarks
	mark.ThirdTermMarks = req.ThirdTermMarks
	mark.MaxMarks = req.MaxMarks
	mark.Remarks = req.Remarks

	// Recalculate total marks and percentage
	mark.TotalMarks = req.FirstTermMarks + req.SecondTermMarks + req.ThirdTermMarks
	mark.Percentage = (mark.TotalMarks / req.MaxMarks) * 100

	// Recalculate grade based on new percentage
	mark.Grade = calculateGrade(mark.Percentage)

	// Save updated mark to database
	if err := database.GetDB().Save(&mark).Error; err != nil {
		log.Printf("Error updating mark: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update mark"})
		return
	}

	log.Printf("Mark updated successfully: ID %s", markID)
	c.JSON(http.StatusOK, mark)
}

// DeleteMark handles DELETE request to remove a mark record
func DeleteMark(c *gin.Context) {
	// markID is extracted from URL path parameter
	markID := c.Param("mark_id")

	// Delete mark by ID
	if err := database.GetDB().Delete(&models.Mark{}, markID).Error; err != nil {
		log.Printf("Error deleting mark: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete mark"})
		return
	}

	log.Printf("Mark deleted successfully: ID %s", markID)
	c.JSON(http.StatusOK, gin.H{"message": "Mark deleted successfully"})
}

// calculateGrade calculates the letter grade based on percentage
// Grading scale:
// A: 90-100%, B: 80-89%, C: 70-79%, D: 60-69%, F: Below 60%
func calculateGrade(percentage float64) string {
	// percentage is the percentage score
	if percentage >= 90 {
		return "A"
	} else if percentage >= 80 {
		return "B"
	} else if percentage >= 70 {
		return "C"
	} else if percentage >= 60 {
		return "D"
	}
	return "F"
}

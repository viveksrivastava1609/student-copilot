package handlers

import (
	"log"
	"math"
	"net/http"

	"student-copilot/pkg/database"
	"student-copilot/pkg/models"

	"github.com/gin-gonic/gin"
)

// GetClassDashboard handles GET request to retrieve class-wise performance summary
// It returns aggregated statistics for a specific class
func GetClassDashboard(c *gin.Context) {
	// class is extracted from URL path parameter
	class := c.Param("class")

	// students will hold all students in the class
	var students []models.Student

	// Query database to find all students in the class
	if err := database.GetDB().Where("class = ?", class).Find(&students).Error; err != nil {
		log.Printf("Error fetching students for class: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch class data"})
		return
	}

	// If no students found, return empty result
	if len(students) == 0 {
		log.Printf("No students found for class: %s", class)
		c.JSON(http.StatusOK, models.ClassResult{
			ClassName:         class,
			TotalStudents:     0,
			SubjectWiseStats:  make(map[string]models.SubjectStats),
		})
		return
	}

	// studentIDs will hold all student IDs for query
	var studentIDs []uint
	for _, student := range students {
		studentIDs = append(studentIDs, student.ID)
	}

	// marks will hold all mark records for students in this class
	var marks []models.Mark

	// Query all marks for the students in this class
	if err := database.GetDB().Where("student_id IN ?", studentIDs).Find(&marks).Error; err != nil {
		log.Printf("Error fetching marks: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch marks data"})
		return
	}

	// Calculate overall class statistics
	classResult := calculateClassStatistics(class, students, marks)

	log.Printf("Generated dashboard for class: %s with %d students", class, len(students))
	c.JSON(http.StatusOK, classResult)
}

// GetAllClassesDashboard handles GET request to retrieve performance summary for all classes
func GetAllClassesDashboard(c *gin.Context) {
	// students will hold all students from all classes
	var students []models.Student

	// Query database to fetch all students
	if err := database.GetDB().Find(&students).Error; err != nil {
		log.Printf("Error fetching students: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch class data"})
		return
	}

	// classMap will group students by their class
	classMap := make(map[string][]models.Student)
	for _, student := range students {
		classMap[student.Class] = append(classMap[student.Class], student)
	}

	// results will hold dashboard data for each class
	var results []models.ClassResult

	// Fetch marks once for all students
	var allMarks []models.Mark
	if len(students) > 0 {
		var studentIDs []uint
		for _, student := range students {
			studentIDs = append(studentIDs, student.ID)
		}

		// Query all marks for all students
		if err := database.GetDB().Where("student_id IN ?", studentIDs).Find(&allMarks).Error; err != nil {
			log.Printf("Error fetching marks: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch marks data"})
			return
		}
	}

	// Calculate statistics for each class
	for className, classStudents := range classMap {
		// Filter marks for this class only
		classMarks := filterMarksByStudents(allMarks, classStudents)
		classResult := calculateClassStatistics(className, classStudents, classMarks)
		results = append(results, classResult)
	}

	log.Printf("Generated dashboard for %d classes", len(results))
	c.JSON(http.StatusOK, gin.H{
		"total_classes": len(results),
		"data":          results,
	})
}

// calculateClassStatistics calculates comprehensive statistics for a class
// It computes overall performance metrics and subject-wise statistics
func calculateClassStatistics(class string, students []models.Student, marks []models.Mark) models.ClassResult {
	// Initialize result structure
	result := models.ClassResult{
		ClassName:        class,
		TotalStudents:    len(students),
		SubjectWiseStats: make(map[string]models.SubjectStats),
	}

	// If no students or marks, return empty result
	if len(students) == 0 || len(marks) == 0 {
		return result
	}

	// subjectMarks will hold marks grouped by subject
	subjectMarks := make(map[string][]float64)

	// Loop through all marks to aggregate by subject
	for _, mark := range marks {
		subjectMarks[mark.Subject] = append(subjectMarks[mark.Subject], mark.Percentage)
	}

	// Variables to track overall class performance
	var allPercentages []float64
	var passCount, failCount int

	// Aggregate data from all marks
	for _, mark := range marks {
		allPercentages = append(allPercentages, mark.Percentage)
		if mark.Percentage >= 40 { // Assuming 40% is passing grade
			passCount++
		} else {
			failCount++
		}
	}

	// Calculate overall class average percentage
	if len(allPercentages) > 0 {
		var sum float64
		for _, pct := range allPercentages {
			sum += pct
		}
		result.AveragePercentage = sum / float64(len(allPercentages))

		// Find highest and lowest scores
		result.TopScore = allPercentages[0]
		result.LowestScore = allPercentages[0]
		for _, pct := range allPercentages {
			if pct > result.TopScore {
				result.TopScore = pct
			}
			if pct < result.LowestScore {
				result.LowestScore = pct
			}
		}
	}

	// Set pass/fail counts
	result.PassedStudents = passCount
	result.FailedStudents = failCount

	// Calculate subject-wise statistics
	for subject, percentages := range subjectMarks {
		if len(percentages) == 0 {
			continue
		}

		// Initialize subject stats
		subjectStat := models.SubjectStats{
			Subject: subject,
		}

		// Calculate average marks for subject
		var sum float64
		for _, pct := range percentages {
			sum += pct
		}
		subjectStat.AverageMarks = sum / float64(len(percentages))

		// Find highest and lowest marks
		subjectStat.HighestMarks = percentages[0]
		subjectStat.LowestMarks = percentages[0]
		for _, pct := range percentages {
			if pct > subjectStat.HighestMarks {
				subjectStat.HighestMarks = pct
			}
			if pct < subjectStat.LowestMarks {
				subjectStat.LowestMarks = pct
			}
		}

		// Calculate pass percentage for subject (>= 40%)
		passCount := 0
		for _, pct := range percentages {
			if pct >= 40 {
				passCount++
			}
		}
		subjectStat.PassPercentage = (float64(passCount) / float64(len(percentages))) * 100

		// Round to 2 decimal places
		subjectStat.PassPercentage = math.Round(subjectStat.PassPercentage*100) / 100
		subjectStat.AverageMarks = math.Round(subjectStat.AverageMarks*100) / 100
		subjectStat.HighestMarks = math.Round(subjectStat.HighestMarks*100) / 100
		subjectStat.LowestMarks = math.Round(subjectStat.LowestMarks*100) / 100

		// Add to result
		result.SubjectWiseStats[subject] = subjectStat
	}

	// Round overall percentages to 2 decimal places
	result.AveragePercentage = math.Round(result.AveragePercentage*100) / 100
	result.TopScore = math.Round(result.TopScore*100) / 100
	result.LowestScore = math.Round(result.LowestScore*100) / 100

	return result
}

// filterMarksByStudents filters marks to only include those for students in the provided list
// This is used to get class-specific marks when aggregating statistics
func filterMarksByStudents(marks []models.Mark, students []models.Student) []models.Mark {
	// studentMap will hold all student IDs for quick lookup
	studentMap := make(map[uint]bool)
	for _, student := range students {
		studentMap[student.ID] = true
	}

	// filtered will hold only the marks for students in this class
	var filtered []models.Mark
	for _, mark := range marks {
		if studentMap[mark.StudentID] {
			filtered = append(filtered, mark)
		}
	}

	return filtered
}

// GetStudentPerformance handles GET request to retrieve detailed performance of a student
func GetStudentPerformance(c *gin.Context) {
	// studentID is extracted from URL path parameter
	studentID := c.Param("student_id")

	// student will hold the student record
	var student models.Student

	// Fetch student by ID
	if err := database.GetDB().First(&student, studentID).Error; err != nil {
		log.Printf("Student not found: %v", err)
		c.JSON(http.StatusNotFound, gin.H{"error": "Student not found"})
		return
	}

	// marks will hold all marks for the student
	var marks []models.Mark

	// Fetch all marks for the student
	if err := database.GetDB().Where("student_id = ?", studentID).Find(&marks).Error; err != nil {
		log.Printf("Error fetching student marks: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch marks"})
		return
	}

	// Calculate overall performance
	var totalPercentage, overallTotal, overallMax float64
	var subjectCount int

	for _, mark := range marks {
		totalPercentage += mark.Percentage
		overallTotal += mark.TotalMarks
		overallMax += mark.MaxMarks
		subjectCount++
	}

	// Calculate average percentage
	var avgPercentage float64
	if subjectCount > 0 {
		avgPercentage = totalPercentage / float64(subjectCount)
	}

	// Determine overall grade
	overallGrade := calculateGrade(avgPercentage)

	log.Printf("Retrieved performance for student %s", studentID)
	c.JSON(http.StatusOK, gin.H{
		"student_id":        student.ID,
		"name":              student.FirstName + " " + student.LastName,
		"class":             student.Class,
		"total_subjects":    subjectCount,
		"average_percentage": math.Round(avgPercentage*100) / 100,
		"overall_grade":     overallGrade,
		"total_marks":       math.Round(overallTotal*100) / 100,
		"max_marks":         math.Round(overallMax*100) / 100,
		"marks":             marks,
	})
}

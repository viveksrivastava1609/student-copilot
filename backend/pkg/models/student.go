package models

import (
	"time"

	"gorm.io/gorm"
)

// Student represents a student in the school system
// It contains personal information and academic details
type Student struct {
	// ID is the unique identifier for the student
	ID uint `gorm:"primaryKey" json:"id"`

	// RollNumber is the unique roll number of the student in the class
	RollNumber string `gorm:"uniqueIndex" json:"roll_number"`

	// FirstName is the first name of the student
	FirstName string `json:"first_name"`

	// LastName is the last name of the student
	LastName string `json:"last_name"`

	// Email is the email address of the student
	Email string `gorm:"uniqueIndex" json:"email"`

	// PhoneNumber is the contact phone number of the student
	PhoneNumber string `json:"phone_number"`

	// DateOfBirth is the date of birth of the student
	DateOfBirth time.Time `json:"date_of_birth"`

	// Class is the class/grade the student belongs to (e.g., "10A", "12B")
	Class string `json:"class"`

	// Section is the section within the class
	Section string `json:"section"`

	// Gender represents the gender of the student
	Gender string `json:"gender"`

	// Address is the residential address of the student
	Address string `json:"address"`

	// ParentName is the name of the parent/guardian
	ParentName string `json:"parent_name"`

	// ParentPhoneNumber is the contact number of the parent
	ParentPhoneNumber string `json:"parent_phone_number"`

	// EnrollmentDate is the date when student was enrolled
	EnrollmentDate time.Time `json:"enrollment_date"`

	// Marks is a relationship to the student's marks record
	Marks []Mark `json:"marks,omitempty" gorm:"foreignKey:StudentID"`

	// CreatedAt is the timestamp when the record was created
	CreatedAt time.Time `json:"created_at"`

	// UpdatedAt is the timestamp when the record was last updated
	UpdatedAt time.Time `json:"updated_at"`

	// DeletedAt is the timestamp when the record was soft deleted
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index"`
}

// Mark represents the marks/scores of a student in various subjects
type Mark struct {
	// ID is the unique identifier for the mark record
	ID uint `gorm:"primaryKey" json:"id"`

	// StudentID is the foreign key reference to the Student
	StudentID uint `json:"student_id"`

	// Subject is the name of the subject (e.g., "Mathematics", "English")
	Subject string `json:"subject"`

	// FirstTermMarks is the marks obtained in the first term
	FirstTermMarks float64 `json:"first_term_marks"`

	// SecondTermMarks is the marks obtained in the second term
	SecondTermMarks float64 `json:"second_term_marks"`

	// ThirdTermMarks is the marks obtained in the third term (if applicable)
	ThirdTermMarks float64 `json:"third_term_marks"`

	// TotalMarks is the total marks out of maximum possible marks
	TotalMarks float64 `json:"total_marks"`

	// MaxMarks is the maximum possible marks for this subject
	MaxMarks float64 `json:"max_marks"`

	// Percentage is the percentage score achieved
	Percentage float64 `json:"percentage"`

	// Grade is the letter grade assigned (A, B, C, D, F, etc.)
	Grade string `json:"grade"`

	// Remarks are any additional remarks about the student's performance
	Remarks string `json:"remarks"`

	// CreatedAt is the timestamp when the record was created
	CreatedAt time.Time `json:"created_at"`

	// UpdatedAt is the timestamp when the record was last updated
	UpdatedAt time.Time `json:"updated_at"`

	// DeletedAt is the timestamp when the record was soft deleted
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index"`
}

// ClassResult holds aggregated result statistics for a class
type ClassResult struct {
	// ClassName is the name of the class
	ClassName string `json:"class_name"`

	// TotalStudents is the total number of students in the class
	TotalStudents int `json:"total_students"`

	// AveragePercentage is the average percentage score in the class
	AveragePercentage float64 `json:"average_percentage"`

	// TopScore is the highest score obtained by any student
	TopScore float64 `json:"top_score"`

	// LowestScore is the lowest score obtained by any student
	LowestScore float64 `json:"lowest_score"`

	// PassedStudents is the number of students who passed
	PassedStudents int `json:"passed_students"`

	// FailedStudents is the number of students who failed
	FailedStudents int `json:"failed_students"`

	// SubjectWiseStats contains statistics for each subject
	SubjectWiseStats map[string]SubjectStats `json:"subject_wise_stats"`
}

// SubjectStats holds statistics for a specific subject
type SubjectStats struct {
	// Subject is the name of the subject
	Subject string `json:"subject"`

	// AverageMarks is the average marks in this subject
	AverageMarks float64 `json:"average_marks"`

	// HighestMarks is the highest marks in this subject
	HighestMarks float64 `json:"highest_marks"`

	// LowestMarks is the lowest marks in this subject
	LowestMarks float64 `json:"lowest_marks"`

	// PassPercentage is the percentage of students who passed in this subject
	PassPercentage float64 `json:"pass_percentage"`
}

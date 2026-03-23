# Variable Manager Documentation

## 📋 Overview

This document describes the variable management strategy used throughout the School System Management application. It covers naming conventions, code documentation standards, and safe practices for handling variables across both backend (Go) and frontend (React).

## 🎯 Principles

1. **Self-Documenting Code**: Variable names clearly indicate their purpose
2. **Type Safety**: Proper type definitions to prevent errors
3. **Nil Safety**: Always check for nil values before using
4. **Documentation**: Every significant variable has comments explaining its purpose
5. **Consistency**: Same conventions applied throughout the project

---

## 📝 Naming Conventions

### Backend (Go)

#### Constants
```go
// Package-level constants use UPPER_SNAKE_CASE
const (
  MAX_FILE_SIZE = 10485760  // 10MB
  DEFAULT_PAGE_SIZE = 20
  GRADING_PASS_THRESHOLD = 40.0
)
```

#### Functions & Methods
```go
// Use camelCase with descriptive names
func (h *StudentHandler) GetStudentByID(c *gin.Context) {
  // Implementation
}

func (s *StudentService) calculateGrade(percentage float64) string {
  // Implementation
}

// Receiver variable names are short (usually 1-3 chars)
func (st *Student) GetFullName() string {
  return st.FirstName + " " + st.LastName
}
```

#### Struct Fields
```go
// Use PascalCase for exported fields
type Student struct {
  ID              uint
  FirstName       string  // Exported (capitalized)
  LastName        string
  Email           string
  Class           string
  CreatedAt       time.Time
  
  // Unexported fields start lowercase
  internalID      string  // Not exported
}
```

#### Local Variables & Parameters
```go
// Short, descriptive names for local scope
func processStudentMarks(student *Student, marks []Mark) {
  // Use short names for parameters
  for _, m := range marks {
    percentage := (m.TotalMarks / m.MaxMarks) * 100
    grade := calculateGrade(percentage)
  }
}

// Loop variables
for i := 0; i < len(students); i++ {
  s := students[i]  // s for student
}

// Well-named temporary variables
db := database.GetDB()
result := db.Create(&newStudent)
```

#### Database Variables
```go
// Use descriptive names for queries
var students []models.Student
var totalCount int64
var classMarks []models.Mark

// Query results
if err := db.Where("class = ?", className).Find(&students).Error; err != nil {
  return err
}
```

### Frontend (React)

#### State Variables
```javascript
// Use camelCase with clear purpose
const [students, setStudents] = useState([]);
const [isLoading, setIsLoading] = useState(false);
const [searchTerm, setSearchTerm] = useState('');
const [classFilter, setClassFilter] = useState('');
const [error, setError] = useState(null);
```

#### Props & Destructuring
```javascript
// Destructure with clear names
function StudentForm({ id, onSubmit, isEdit }) {
  // Implementation
}

// Or use full props object
function Dashboard(props) {
  const { classesData, loading, error } = props;
}
```

#### Constants
```javascript
// Use UPPER_SNAKE_CASE
const API_BASE_URL = 'http://localhost:8080';
const MAX_FILE_SIZE = 10485760;
const DEFAULT_PAGE_SIZE = 20;

// Or use camelCase for object constants
const gradeThresholds = {
  A: 90,
  B: 80,
  C: 70,
  D: 60,
  F: 0,
};
```

#### Function Names
```javascript
// Use camelCase for handler functions
const handleInputChange = (e) => {
  // Implementation
};

const handleSubmit = async (e) => {
  // Implementation
};

// Use descriptive names for utility functions
const calculateGradePercentage = (marks) => {
  // Implementation
};

const formatDate = (date) => {
  // Implementation
};
```

---

## 🛡️ Nil/Null Safety

### Backend (Go)

#### Checking Void Pointers
```go
// Always check for nil before dereferencing
if student == nil {
  log.Println("Student is nil")
  return errors.New("student not found")
}

// Safe field access
if student != nil && student.Class != "" {
  processClass(student.Class)
}

// Using receiver pointer safely
func (s *Student) GetID() uint {
  if s == nil {
    return 0
  }
  return s.ID
}
```

#### Checking Errors
```go
// Always check errors returned from functions
if err != nil {
  log.Printf("Error occurred: %v", err)
  c.JSON(http.StatusInternalServerError, gin.H{"error": "Internal error"})
  return
}

// For database operations
if err := database.GetDB().First(&student, id).Error; err != nil {
  if errors.Is(err, gorm.ErrRecordNotFound) {
    return NotFoundError
  }
  return InternalError
}
```

#### Safe Slice Operations
```go
// Check length before accessing
if len(students) > 0 {
  firstStudent := students[0]
}

// Safe iteration
for i := range students {
  // Use index to access slice elements safely
  processStudent(students[i])
}

// Safe slicing
if len(students) > 10 {
  top10 := students[:10]
}
```

#### Safe Type Assertions
```go
// Always use comma ok idiom
value, ok := someInterface.(string)
if !ok {
  log.Println("Type assertion failed")
  return
}

// Use in loops
for _, item := range items {
  if str, ok := item.(string); ok {
    processString(str)
  }
}
```

#### Safe Database Queries
```go
// Check if query returned results
var students []models.Student
result := db.Where("class = ?", class).Find(&students)
if result.Error != nil {
  return result.Error
}

// Check row count
if result.RowsAffected == 0 {
  return NotFoundError
}
```

### Frontend (React)

#### Optional Chaining
```javascript
// Use optional chaining for null-safe access
const studentName = student?.firstName || 'Unknown';

// Safe array access
const firstMark = marks?.[0];

// Safe nested access
const email = response?.data?.student?.email;
```

#### Null/Undefined Checks
```javascript
// Check before using
if (data && data.length > 0) {
  processData(data);
}

// Ternary for conditional rendering
{isLoading ? <Spinner /> : <Content />}

// Logical AND for conditional rendering
{students && students.length > 0 && <StudentList students={students} />}
```

#### Safe Object Access
```javascript
// Use get() function for safe access
const getStudentAge = (student) => {
  return student ? calculateAge(student.dateOfBirth) : 'N/A';
};

// Or destructure with defaults
function StudentCard({ student = {}, onSelect }) {
  const { id = 0, name = 'Unknown' } = student;
  return <div>{name}</div>;
}
```

---

## 📚 Code Documentation Standards

### Backend (Go)

#### Function Documentation
```go
// GetStudentByID retrieves a single student from database by their ID member
// It fetches the student record and all associated mark records
// 
// Parameters:
//   c (*gin.Context) - Gin request context containing student ID in URL parameter
//
// Returns:
//   Responds with:
//   - 200 OK: Student record as JSON
//   - 404 Not Found: If student doesn't exist
//   - 500 Internal Server Error: For database errors
func (h *StudentHandler) GetStudentByID(c *gin.Context) {
  // Implementation with inline comments
}
```

#### Type Documentation
```go
// Student represents a student in the school system.
// It contains personal information, academic details, and relationships to marks.
//
// Fields:
//   ID (uint): Unique identifier for the student
//   RollNumber (string): Unique roll number in the class
//   FirstName (string): Student's first name
//   LastName (string): Student's last name
//   Email (string): Email address (unique)
//   Class (string): Current class/grade (e.g., "10A")
//   Marks ([]Mark): Related marks records for the student
type Student struct {
  ID          uint
  RollNumber  string
  FirstName   string
  LastName    string
  Email       string
  Class       string
  Marks       []Mark
  // ... other fields
}
```

#### Variable Documentation
```go
// db is the global database connection instance
// It's initialized in the init() function and used throughout the application
var Database *gorm.DB

// config holds the application configuration
// Settings include server port, database path, and CORS settings
var config = GetDefaultConfig()

// passThreshold defines the minimum percentage score to pass
// Any score at or above this value is considered a pass (40%)
const passThreshold = 40.0
```

### Frontend (React)

#### Component Documentation
```javascript
/**
 * StudentList Component
 * 
 * Displays a list of all students with pagination, filtering, and search capabilities
 * Allows users to view, edit, and delete student records
 * 
 * State Variables:
 *   students (array): Array of student objects from API
 *   loading (boolean): Loading state while fetching data
 *   error (string): Error message if fetch fails
 *   searchTerm (string): Current search input value
 *   classFilter (string): Selected class for filtering
 * 
 * Functions:
 *   fetchStudents(): Fetches students from backend API
 *   deleteStudent(id): Removes a student after confirmation
 *   getFilteredStudents(): Filters students based on search and class
 * 
 * @component
 * @example
 * return <StudentList />
 */
function StudentList() {
  // Implementation
}
```

#### Function Documentation
```javascript
/**
 * calculateGrade - Determines letter grade from percentage score
 * 
 * Grading Scale:
 *   A: 90-100%, B: 80-89%, C: 70-79%, D: 60-69%, F: Below 60%
 * 
 * @param {number} percentage - The percentage score (0-100)
 * @returns {string} - Letter grade (A, B, C, D, or F)
 * 
 * @example
 * const grade = calculateGrade(85); // Returns 'B'
 */
const calculateGrade = (percentage) => {
  if (percentage >= 90) return 'A';
  if (percentage >= 80) return 'B';
  if (percentage >= 70) return 'C';
  if (percentage >= 60) return 'D';
  return 'F';
};
```

#### State Hook Documentation
```javascript
// studentFormData holds all student information entered in the form
// Updated in real-time as user types in input fields
// Structure matches Student model from backend API
const [studentFormData, setStudentFormData] = useState({
  roll_number: '',
  first_name: '',
  last_name: '',
  email: '',
  phone_number: '',
  date_of_birth: '',
  class: '',
  section: '',
  // ... other fields
});

// isLoading tracks whether data is currently being fetched from backend
// Used to show loading spinner while request is in progress
const [isLoading, setIsLoading] = useState(false);

// searchResults contains filtered students based on current search term
// Recalculated on every searchTerm change
const [searchResults, setSearchResults] = useState([]);
```

---

## 🔄 Best Practices

### 1. Variable Scope
```go
// Backend: Keep variables in smallest scope needed
func ProcessStudents(students []models.Student) {
  for _, student := range students {
    // 'marks' scope is limited to this inner block
    marks := student.Marks
    if len(marks) > 0 {
      processMarks(marks)
    }
  }
  // 'marks' is inaccessible here (good!)
}
```

```javascript
// Frontend: Use const by default, let if reassignment needed
function StudentForm() {
  const students = []; // Won't be reassigned
  let currentStudent = null; // Will be reassigned on fetch
  
  const handleUpdate = (data) => {
    currentStudent = data; // Valid reassignment
  };
}
```

### 2. Meaningful Names
```go
// ❌ Bad - unclear purpose
func getPeople(id int) {
}

// ✅ Good - clear purpose
func GetStudentByID(id uint) (*models.Student, error) {
}

// ❌ Bad - confusing abbreviation
var cds []ClassData

// ✅ Good - clear name
var classResults []models.ClassResult
```

```javascript
// ❌ Bad - generic name
const data = fetchFromAPI();

// ✅ Good - specific name
const students = fetchAllStudents();

// ❌ Bad - unclear condition
if (s && s.l > 0) { }

// ✅ Good - clear condition
if (student && student.marks.length > 0) { }
```

### 3. Avoid Magic Numbers
```go
// ❌ Bad - what does 40 mean?
if percentage < 40 {
  student.Status = "Failed"
}

// ✅ Good - named constant
const PassPercentageThreshold = 40.0
if percentage < PassPercentageThreshold {
  student.Status = "Failed"
}
```

### 4. Comment Complex Logic
```go
// Calculate weighted average considering term weights
// Term 1: 20%, Term 2: 30%, Term 3: 50%
weightedAverage := (term1 * 0.2) + (term2 * 0.3) + (term3 * 0.5)
percentage := (weightedAverage / maxMarks) * 100
```

---

## ✅ Checklist for Code Review

When writing or reviewing code, ensure:

- [ ] All exported functions have comments
- [ ] All struct fields are documented
- [ ] Complex logic has inline comments
- [ ] Variable names are self-documenting
- [ ] Nil/null checks before use in all cases
- [ ] Error handling is present and logged
- [ ] No magic numbers (use named constants)
- [ ] Consistent naming conventions followed
- [ ] Type safety is enforced
- [ ] Code compiles/processes without warnings

---

## 📚 Examples in Codebase

### Backend Examples
- **Models**: `backend/pkg/models/student.go` - Fully documented struct fields
- **Handlers**: `backend/pkg/handlers/student.go` - Documented functions and parameters
- **Database**: `backend/pkg/database/db.go` - Database initialization with documentation
- **Utilities**: `backend/pkg/handlers/utils.go` - Helper function documentation

### Frontend Examples
- **Services**: `frontend/src/services/api.js` - API call documentation
- **Pages**: `frontend/src/pages/Dashboard.js` - Component documentation
- **Components**: `frontend/src/pages/StudentForm.js` - Form logic documentation

---

## 🔗 References

- [Go Code Comments](https://go.dev/doc/effective_go#commentary)
- [React Component Documentation](https://react.dev/learn)
- [JSDoc Documentation Style](https://jsdoc.app/)
- [Code Documentation Best Practices](https://google.github.io/styleguide/cppguide.html#Comments)

---

**Last Updated**: March 2026  
**Version**: 1.0

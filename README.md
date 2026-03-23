# School System Management Web App

A comprehensive web application for managing school student records, marks, and performance analytics. Built with **Go Gin** backend and **ReactJS** frontend.

## 📋 Features

### Student Management
- ✅ Create, Read, Update, Delete (CRUD) student records
- ✅ Store personal information (name, email, DOB, address, contact)
- ✅ Store academic information (class, section, roll number)
- ✅ Store parent/guardian information
- ✅ Search and filter students by name, email, or class

### Marks Management
- ✅ Record marks for multiple subjects
- ✅ Support for multiple terms (term 1, term 2, term 3)
- ✅ Automatic percentage and grade calculation
- ✅ Grade scale: A (90+), B (80-89), C (70-79), D (60-69), F (<60)
- ✅ Add remarks and notes for each subject

### Dashboard & Analytics
- ✅ **Main Dashboard**: School-wide performance summary
  - Total students count
  - Total classes
  - Overall pass rate
  - Average percentage across all students
  - Class-wise performance cards
  
- ✅ **Class Dashboard**: Detailed class-specific analytics
  - Class-wise statistics
  - Subject-wise analysis
  - Student pass/fail distribution
  - Subject performance rankings
  
- ✅ **Student Performance**: Individual student details
  - Overall grade and percentage
  - Subject-wise marks breakdown
  - Performance analysis and feedback
  - Visual progress bars

### Technical Features
- ✅ RESTful API design
- ✅ SQLite database with GORM ORM
- ✅ CORS support for cross-origin requests
- ✅ Comprehensive code documentation
- ✅ Variable management and safe nil checks
- ✅ Error handling and validation
- ✅ Responsive UI design

## 🏗️ Project Architecture

```
school-system-web-app/
├── backend/                      # Go Gin API Backend
│   ├── cmd/
│   │   └── main.go              # Application entry point
│   ├── pkg/
│   │   ├── config/
│   │   │   └── config.go        # Configuration management
│   │   ├── database/
│   │   │   └── db.go            # Database initialization
│   │   ├── models/
│   │   │   └── student.go       # Data models
│   │   └── handlers/
│   │       ├── student.go       # Student endpoints
│   │       ├── marks.go         # Marks endpoints
│   │       ├── dashboard.go     # Dashboard endpoints
│   │       └── utils.go         # Utility functions
│   ├── go.mod                   # Go module file
│   └── go.sum                   # Go dependencies hash
│
└── frontend/                     # ReactJS Frontend
    ├── src/
    │   ├── App.js               # Main app component
    │   ├── index.js             # React entry point
    │   ├── pages/               # Page components
    │   │   ├── StudentList.js
    │   │   ├── StudentForm.js
    │   │   ├── MarksForm.js
    │   │   ├── Dashboard.js
    │   │   ├── ClassDashboard.js
    │   │   └── StudentPerformance.js
    │   ├── services/
    │   │   └── api.js           # API service layer
    │   └── styles/              # CSS stylesheets
    │       ├── index.css
    │       ├── App.css
    │       ├── Form.css
    │       ├── Dashboard.css
    │       ├── StudentList.css
    │       ├── ClassDashboard.css
    │       └── StudentPerformance.css
    ├── public/
    │   └── index.html           # HTML template
    └── package.json             # npm dependencies
```

## 🚀 Getting Started

### Prerequisites
- **Go 1.21+** - [Download](https://golang.org/dl/)
- **Node.js 16+** - [Download](https://nodejs.org/)
- **npm** or **yarn**

### Backend Setup (Go)

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Initialize Go modules:**
   ```bash
   go mod download
   ```

3. **Run the server:**
   ```bash
   go run cmd/main.go
   ```

   The backend server will start on `http://localhost:8080`

### Frontend Setup (React)

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm start
   ```

   The frontend will open on `http://localhost:3000`

## 📚 API Documentation

### Base URL
```
http://localhost:8080/api
```

### Student Endpoints

#### Create Student
```
POST /api/students
Content-Type: application/json

{
  "roll_number": "001",
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "phone_number": "+1-234-567-8900",
  "date_of_birth": "2008-05-15",
  "class": "10A",
  "section": "A",
  "gender": "Male",
  "address": "123 Main Street, City",
  "parent_name": "Jane Doe",
  "parent_phone_number": "+1-234-567-8901"
}
```

#### Get All Students
```
GET /api/students
GET /api/students?class=10A  # Filter by class
```

#### Get Student By ID
```
GET /api/students/:id
```

#### Update Student
```
PUT /api/students/:id
Content-Type: application/json
```

#### Delete Student
```
DELETE /api/students/:id
```

#### Get Students By Class
```
GET /api/students/class/:className
```

### Marks Endpoints

#### Create Marks
```
POST /api/marks
Content-Type: application/json

{
  "student_id": 1,
  "subject": "Mathematics",
  "first_term_marks": 85,
  "second_term_marks": 90,
  "third_term_marks": 88,
  "max_marks": 100,
  "remarks": "Good performance"
}
```

#### Get Student Marks
```
GET /api/marks/student/:student_id
```

#### Get Mark By ID
```
GET /api/marks/:mark_id
```

#### Update Mark
```
PUT /api/marks/:mark_id
```

#### Delete Mark
```
DELETE /api/marks/:mark_id
```

### Dashboard Endpoints

#### Get Class Dashboard
```
GET /api/dashboard/class/:className

Response:
{
  "class_name": "10A",
  "total_students": 30,
  "average_percentage": 75.5,
  "top_score": 96.0,
  "lowest_score": 45.0,
  "passed_students": 27,
  "failed_students": 3,
  "subject_wise_stats": {
    "Mathematics": {
      "subject": "Mathematics",
      "average_marks": 78.5,
      "highest_marks": 99.0,
      "lowest_marks": 45.0,
      "pass_percentage": 90.0
    }
  }
}
```

#### Get All Classes Dashboard
```
GET /api/dashboard/all-classes
```

#### Get Student Performance
```
GET /api/dashboard/student/:student_id

Response:
{
  "student_id": 1,
  "name": "John Doe",
  "class": "10A",
  "total_subjects": 5,
  "average_percentage": 82.5,
  "overall_grade": "B",
  "total_marks": 412.5,
  "max_marks": 500,
  "marks": [...]
}
```

## 🔧 Variable Manager & Code Documentation

### Code Documentation Standards
Every function, type, and complex logic includes comments explaining:
- **What**: Purpose of the function/variable
- **Why**: Reason for implementation
- **How**: How to use it
- **Parameters**: Input parameters and their meanings
- **Returns**: What the function returns

### Variable Naming Conventions
- **Constants**: `UPPER_CASE` (for package-level constants)
- **Functions**: `camelCase` with descriptive names
- **Structs**: `PascalCase`
- **Package Variables**: Use meaningful, self-documenting names
- **Local Variables**: Short names for temporary variables, longer for important ones

### Nil Check Examples
```go
// Safe database query
if err := database.GetDB().First(&student, studentID).Error; err != nil {
  // Handle error
  return
}

// Safe slice operations
var students []models.Student
if len(students) > 0 {
  // Process students
}

// Safe pointer checks
if student != nil && student.Class != "" {
  // Use student data
}
```

## 📊 Data Models

### Student Model
```go
type Student struct {
  ID                  uint
  RollNumber          string
  FirstName           string
  LastName            string
  Email               string
  PhoneNumber         string
  DateOfBirth         time.Time
  Class               string
  Section             string
  Gender              string
  Address             string
  ParentName          string
  ParentPhoneNumber   string
  EnrollmentDate      time.Time
  Marks               []Mark
  CreatedAt           time.Time
  UpdatedAt           time.Time
  DeletedAt           gorm.DeletedAt
}
```

### Mark Model
```go
type Mark struct {
  ID                  uint
  StudentID           uint
  Subject             string
  FirstTermMarks      float64
  SecondTermMarks     float64
  ThirdTermMarks      float64
  TotalMarks          float64
  MaxMarks            float64
  Percentage          float64
  Grade               string
  Remarks             string
  CreatedAt           time.Time
  UpdatedAt           time.Time
  DeletedAt           gorm.DeletedAt
}
```

## 🎨 Component Structure (Frontend)

### Page Components
- **StudentList.js**: Display and manage all students
- **StudentForm.js**: Create and edit student records
- **MarksForm.js**: Add and edit student marks
- **Dashboard.js**: Overall school statistics
- **ClassDashboard.js**: Class-specific analytics
- **StudentPerformance.js**: Individual student details

### Service Layer
- **api.js**: Centralized API calls using axios
  - `studentService`: Student CRUD operations
  - `marksService`: Mark management
  - `dashboardService`: Analytics endpoints
  - `healthService`: Server health checks

## 🗄️ Database Schema

### SQLite Tables
1. **students**: Stores student information
   - Primary Key: `id`
   - Unique: `roll_number`, `email`
   - Soft Delete: `deleted_at`

2. **marks**: Stores student marks
   - Primary Key: `id`
   - Foreign Key: `student_id` → students.id
   - Soft Delete: `deleted_at`

## 🔐 Validation & Error Handling

### Frontend Validation
- Email format validation
- Required field validation
- Date format validation
- Number range validation
- Search and filter optimization

### Backend Validation
- GORM validation tags
- Email uniqueness checks
- Data type validation
- Business logic validation
- SQL injection prevention

## 📈 Performance Features
- Efficient database queries
- Soft deletes for data integrity
- Transaction support
- Indexed fields for fast searches
- Responsive pagination (if implemented)

## 🛠️ Build & Deployment

### Build Backend (Go)
```bash
cd backend
go build -o school-system cmd/main.go
./school-system
```

### Build Frontend (React)
```bash
cd frontend
npm run build
# Output in build/ directory
```

## 📝 Configuration

### Backend (config.go)
```go
type AppConfig struct {
  ServerPort      string
  ServerHost      string
  DatabasePath    string
  Environment     string
  EnableCORS      bool
  AllowedOrigins  []string
}
```

### Environment Variables (Optional)
```bash
# Create .env file if needed
API_URL=http://localhost:8080
REACT_APP_API_URL=http://localhost:8080
```

## 🚨 Error Handling

### HTTP Status Codes
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `404`: Not Found
- `500`: Internal Server Error

## 📱 Responsive Design
- Mobile-first approach
- Media queries for tablets (768px) and mobile (480px)
- Flexible grid layouts
- Touch-friendly buttons

## 🔍 Testing Tips
1. Start both servers
2. Add students via the form
3. Add marks for students
4. View performance in dashboards
5. Test filtering and search
6. Test responsive design on different screens

## 🐛 Troubleshooting

### Backend Issues
- Ensure Go 1.21+ is installed
- Check port 8080 is not in use
- Verify database file permissions
- Check CORS headers if frontend can't connect

### Frontend Issues
- Ensure Node.js 16+ is installed
- Clear npm cache: `npm cache clean --force`
- Delete node_modules and reinstall: `npm install`
- Check backend is running on port 8080

## 📄 License
This project is open source and available under the MIT License.

## 👥 Support
For issues and questions, please open an issue in the repository.

---

**Version**: 1.0.0  
**Last Updated**: March 2026  
**Database**: SQLite  
**Backend Framework**: Gin (Go)  
**Frontend Framework**: React 18  

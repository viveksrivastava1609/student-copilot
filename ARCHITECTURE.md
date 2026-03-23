# System Architecture - School Management System

## 🏛️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Client (Browser)                       │
│                     ReactJS Frontend                        │
├─────────────────────────────────────────────────────────────┤
│                    HTTP/RESTful API                         │
│                  (CORS Enabled, JSON)                       │
├─────────────────────────────────────────────────────────────┤
│                    Gin Web Framework                        │
│                   Go Backend Server                         │
│                    (Port 8080)                              │
├─────────────────────────────────────────────────────────────┤
│                  SQLite Database                            │
│              (school.db - Single File)                      │
└─────────────────────────────────────────────────────────────┘
```

## 🎯 Architectural Patterns

### Backend: MVC-like Pattern
```
┌─────────────────────────────────────────┐
│         Models (Data Layer)             │
│  - Student                              │
│  - Mark                                 │
│  - ClassResult                          │
│  - SubjectStats                         │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│      Database Layer (GORM/SQLite)       │
│  - Connection Management                │
│  - Migrations                           │
│  - Query Execution                      │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│        Handlers (Business Logic)        │
│  - StudentHandler                       │
│  - MarksHandler                         │
│  - DashboardHandler                     │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│      Router (Gin Framework)             │
│  - Route Registration                   │
│  - Middleware Setup                     │
│  - Request/Response Handling            │
└─────────────────────────────────────────┘
```

### Frontend: Component-Based Architecture
```
┌─────────────┐
│   App.js    │ (Root Component)
└──────┬──────┘
       │
       ├─── Navigation (App.css)
       │
       └─── Routes
            │
            ├─── Pages
            │    ├── StudentList
            │    ├── StudentForm
            │    ├── MarksForm
            │    ├── Dashboard
            │    ├── ClassDashboard
            │    └── StudentPerformance
            │
            └─── Services
                 └── API (api.js)
                    ├── studentService
                    ├── marksService
                    ├── dashboardService
                    └── healthService
```

---

## 📊 Data Flow Architecture

### Student Creation Flow
```
┌──────────────────┐
│  React Form      │
│ (StudentForm.js) │
└────────┬─────────┘
         │ fillFormData()
         ▼
┌──────────────────────────────┐
│  API Service                 │
│ (studentService.create())    │
└────────┬─────────────────────┘
         │ POST /api/students
         ▼
┌──────────────────────────────┐
│  Gin Router                  │
│ (Routes)                     │
└────────┬─────────────────────┘
         │ Match POST /api/students
         ▼
┌──────────────────────────────┐
│  Handler                     │
│ (CreateStudent)              │
│ - Validate input             │
│ - Parse form data            │
└────────┬─────────────────────┘
         │ Prepare model
         ▼
┌──────────────────────────────┐
│  Database Layer              │
│ (GORM)                       │
│ - Execute INSERT             │
│ - Check unique constraints   │
└────────┬─────────────────────┘
         │ SQLite
         ▼
┌──────────────────────────────┐
│  Database File               │
│ (school.db)                  │
│ - Store student record       │
└────────┬─────────────────────┘
         │ Query result
         ▼
┌──────────────────────────────┐
│  Handler Response            │
│ - Status 201 Created         │
│ - Student JSON in body       │
└────────┬─────────────────────┘
         │ HTTP Response
         ▼
┌──────────────────────────────┐
│  React Component             │
│ - Update local state         │
│ - Show success message       │
│ - Navigate to list           │
└──────────────────────────────┘
```

### Dashboard Data Flow
```
┌────────────────────────┐
│ User navigates to      │
│ Dashboard              │
└───────┬────────────────┘
        │ useEffect()
        ▼
┌────────────────────────┐
│ API Call               │
│ /api/dashboard/        │
│  all-classes           │
└───────┬────────────────┘
        │ HTTP GET
        ▼
┌────────────────────────┐
│ Gin Handler            │
│ GetAllClassesDashboard │
│ - Fetch all students   │
│ - Group by class       │
│ - Calculate stats      │
└───────┬────────────────┘
        │ Database Query
        ▼
┌────────────────────────┐
│ GORM Database Layer    │
│ - Query Students table │
│ - Query Marks table    │
└───────┬────────────────┘
        │ Fetch data
        ▼
┌────────────────────────┐
│ Calculate Statistics   │
│ - Average percentage   │
│ - Pass/Fail counts     │
│ - Subject-wise stats   │
└───────┬────────────────┘
        │ Prepare JSON
        ▼
┌────────────────────────┐
│ HTTP Response 200 OK   │
│ - ClassResult array    │
│ - With all stats       │
└───────┬────────────────┘
        │ Render
        ▼
┌────────────────────────┐
│ React Component        │
│ - Display dashboard    │
│ - Show class cards     │
│ - Render statistics    │
└────────────────────────┘
```

---

## 🗄️ Database Schema

### ERD (Entity Relationship Diagram)
```
┌─────────────────────┐
│ STUDENTS            │
├─────────────────────┤
│ id (PK)             │
│ roll_number (U)     │─┐
│ first_name          │ │
│ last_name           │ │
│ email (U)           │ │
│ phone_number        │ │ One-to-Many
│ date_of_birth       │ │ Relationship
│ class               │ │
│ section             │ │
│ gender              │ │
│ address             │ │
│ parent_name         │ │
│ parent_phone        │ │
│ enrollment_date     │ │
│ created_at          │ │
│ updated_at          │ │
│ deleted_at (SFT)    │ │
└─────────────────────┘ │
                        │
                        │ FK: student_id
                        │
                        ▼
┌─────────────────────┐
│ MARKS               │
├─────────────────────┤
│ id (PK)             │
│ student_id (FK)     │
│ subject             │
│ first_term_marks    │
│ second_term_marks   │
│ third_term_marks    │
│ total_marks         │
│ max_marks           │
│ percentage          │
│ grade               │
│ remarks             │
│ created_at          │
│ updated_at          │
│ deleted_at (SFT)    │
└─────────────────────┘

Legend:
PK = Primary Key
FK = Foreign Key
U = Unique Constraint
SFT = Soft Delete (gorm.DeletedAt)
```

### Table Details

#### STUDENTS Table
- **id**: AUTO_INCREMENT primary key
- **roll_number**: Unique identifier within class
- **email**: Unique, used for authentication possibility
- **class**: Indexed for quick filtering
- **deleted_at**: Soft delete support for data recovery

#### MARKS Table
- **student_id**: Foreign key to STUDENTS
- **subject**: Indexed for subject-wise queries
- **calculated fields**: percentage, grade (derived from marks)

---

## 🔄 API Endpoints Architecture

### Routes Structure
```
/api
├── /students (Student Management)
│   ├── GET      /api/students              List all students
│   ├── POST     /api/students              Create new student
│   ├── GET      /api/students/:id          Get student by ID
│   ├── PUT      /api/students/:id          Update student
│   ├── DELETE   /api/students/:id          Delete student
│   └── GET      /api/students/class/:class Get students by class
│
├── /marks (Marks Management)
│   ├── GET      /api/marks/student/:id     Get student's marks
│   ├── POST     /api/marks                 Create marks
│   ├── GET      /api/marks/:id             Get mark by ID
│   ├── PUT      /api/marks/:id             Update marks
│   └── DELETE   /api/marks/:id             Delete marks
│
├── /dashboard (Analytics)
│   ├── GET      /api/dashboard/class/:class       Class dashboard
│   ├── GET      /api/dashboard/all-classes        All classes dashboard
│   └── GET      /api/dashboard/student/:id        Student performance
│
└── /health (Server Status)
    └── GET      /api/health                Check API availability
```

### Request/Response Pattern
```
REQUEST:
┌──────────────────────────────┐
│ HTTP Method                  │
│ URL Path                     │
│ Headers {Content-Type, ...}  │
│ Body (if applicable)         │
└──────────────────────────────┘
            │
            ▼ (through Gin Router)
    ┌──────────────────────────────┐
    │ Handler Function             │
    │ - Validate input             │
    │ - Execute business logic     │
    │ - Call database              │
    └──────────────────────────────┘
            │
            ▼
RESPONSE:
┌──────────────────────────────┐
│ HTTP Status Code (200/201...) │
│ Headers {Content-Type, ...}  │
│ Body (JSON data)             │
└──────────────────────────────┘
```

---

## 🔐 Middleware & Security

### CORS Middleware
```
Request from frontend:
  http://localhost:3000

┌─────────────────────────────┐
│ CORS Middleware             │
│ - Check Origin              │
│ - Add response headers      │
│ - Allow credentials         │
│ - Handle preflight          │
└──────┬──────────────────────┘
       │ ✓ Allowed
       ▼
   Forward to handler
```

### Error Handling Flow
```
Handler Error ─────┐
                   │
         ┌─────────▼──────────┐
         │ Error Handler      │
         │ - Log error        │
         │ - Format response  │
         │ - Return HTTP code │
         └─────────┬──────────┘
                   │
       ┌───────────┴───────┬──────────┬──────────┐
       ▼                   ▼          ▼          ▼
    400 Bad         404 Not Found  500 Server  Custom
    Request         (Resource)     Error       Errors
```

---

## 📱 Frontend State Management

### Component State Management
```
App (Root)
├── serverStatus
├── ...routes...
│
├── StudentList
│   ├── students (array)
│   ├── loading (bool)
│   ├── searchTerm (string)
│   └── classFilter (string)
│
├── StudentForm
│   ├── formData (object)
│   ├── loading (bool)
│   ├── submitting (bool)
│   └── error (string)
│
└── Dashboard
    ├── classesData (array)
    ├── loading (bool)
    └── error (string)
```

### Data Flow with API
```
Component renders
       │
       ▼
useEffect() hook
       │
       ▼
API Service call
(axios instance)
       │
       ▼
Backend HTTP request
       │
       ▼
Backend processes
       │
       ▼
HTTP response (JSON)
       │
       ▼
Parse & setState
       │
       ▼
Re-render component
```

---

## 🏃 Performance Considerations

### Database Indexing
```
Indexed Fields:
- students.roll_number    (uniqueness)
- students.email          (uniqueness)
- students.class          (filtering)
- marks.student_id        (foreign key)
- marks.deleted_at        (soft delete)
```

### Query Optimization
- Use GORM eager loading: `db.Preload("Marks")`
- Filter early to reduce data transfer
- Calculate aggregates in backend (not frontend)
- Limit result sets where applicable

### Frontend Optimization
- Use React.memo() for expensive components
- Lazy load components if needed
- Cache API responses locally
- Minimize re-renders with proper state management

---

## 🔄 Deployment Architecture

### Development Setup
```
localhost:3000 (Frontend)
       │
       ├─────http─────┐
       │              ▼
  Browser        localhost:8080 (Backend)
                      │
                      ▼
                  school.db (Local)
```

### Production Setup (Example)
```
Web Server (Nginx/Apache)
       │
       ├─── Frontend (Built React)
       │
       └─── Backend Service
            │
            ▼
        Database Server
```

---

## 📚 Technology Stack

### Backend
- **Language**: Go 1.21+
- **Framework**: Gin v1.9.1
- **Database**: SQLite with GORM v1.25.4
- **Server**: HTTP/JSON REST API

### Frontend
- **Framework**: React 18.2.0
- **Router**: React Router v6.14.0
- **HTTP Client**: Axios 1.4.0
- **Styling**: CSS3 with custom stylesheets

### Database
- **Type**: SQLite (file-based)
- **ORM**: GORM (Go)
- **Features**: 
  - Soft deletes
  - Automatic timestamps
  - Foreign key support
  - Migration support

---

## 🚀 Scalability Notes

Current limitations and future improvements:

### Current (Single File SQLite)
- SQLite good for development
- File-based database
- Limited to single machine

### Future Improvements
- **Upgrade to PostgreSQL** for multi-user production
- **Add connection pooling** for better performance
- **Implement caching layer** (Redis)
- **Add message queue** (RabbitMQ) for async tasks
- **Containerize** with Docker
- **Use Kubernetes** for orchestration

---

## 📊 Monitoring & Logging

### Backend Logging
```go
// Log important events
log.Println("Student created successfully")
log.Printf("Error fetching students: %v", err)

// Structured logging (future upgrade)
// Use structured logging library like logrus
```

### Frontend Logging
```javascript
// Log API calls and errors
console.log("Fetching students...");
console.error("Error:", error);

// Future: Integration with error tracking (Sentry)
```

---

**Last Updated**: March 2026  
**Version**: 1.0.0

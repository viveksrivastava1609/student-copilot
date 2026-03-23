# Quick Start Guide - School System Management App

## ⚡ Prerequisites
- **Go 1.21+**: [Download](https://golang.org/dl/)
- **Node.js 16+**: [Download](https://nodejs.org/)

## 📦 Installation & Running

### Option 1: Run Backend First

#### Step 1: Start Go Backend
```bash
# Navigate to backend folder
cd backend

# Download dependencies
go mod download

# Run the server
go run cmd/main.go
```

**Expected Output:**
```
========================================
Starting School System Web App
========================================
Initializing database...
Database connection established successfully
Database migrations completed successfully
Setting up API routes...
========================================
Server listening on 0.0.0.0:8080
API Documentation:
  Students API: /api/students
  Marks API: /api/marks
  Dashboard API: /api/dashboard
  Health Check: /api/health
========================================
```

Server is now running at: **http://localhost:8080**

#### Step 2: Start React Frontend (in new terminal)
```bash
# Navigate to frontend folder
cd frontend

# Install dependencies (first time only)
npm install

# Start development server
npm start
```

**Expected Output:**
```
Compiled successfully!

You can now view student-copilot-frontend in your browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.x.x.x:3000

Note that the development build is not optimized.
To create a production build, use npm run build.
```

App is now running at: **http://localhost:3000**

---

### Option 2: Using Concurrent Terminals

**Terminal 1 - Backend:**
```bash
cd backend && go run cmd/main.go
```

**Terminal 2 - Frontend:**
```bash
cd frontend && npm install && npm start
```

---

## 🎯 First Steps

1. **Open the App**: Navigate to `http://localhost:3000` in your browser
2. **Create a Student**: 
   - Click "Add Student" in navigation
   - Fill in the form
   - Click "Create Student"
3. **Add Marks**:
   - Click "Add Marks" in navigation
   - Select the student you created
   - Enter marks for a subject
   - Submit
4. **View Dashboard**:
   - Click "Dashboard" to see class statistics
   - Click on a class card to see detailed dashboard

---

## 📚 API Testing with curl

### Test Backend Connection
```bash
curl http://localhost:8080/api/health
```

### Create a Student
```bash
curl -X POST http://localhost:8080/api/students \
  -H "Content-Type: application/json" \
  -d '{
    "roll_number": "001",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "date_of_birth": "2008-05-15",
    "class": "10A"
  }'
```

### Get All Students
```bash
curl http://localhost:8080/api/students
```

### Get Class Dashboard
```bash
curl http://localhost:8080/api/dashboard/class/10A
```

---

## 🛑 Stopping the App

- **Frontend**: Press `Ctrl+C` in the terminal
- **Backend**: Press `Ctrl+C` in the terminal

---

## ⚙️ Configuration

### Backend Port (Default: 8080)
Edit `backend/pkg/config/config.go`:
```go
ServerPort: ":8080",  // Change port here
```

### Frontend API URL (Default: http://localhost:8080)
Edit `frontend/package.json`:
```json
"proxy": "http://localhost:8080"  // Change backend URL here
```

---

## 📁 Project Structure

```
student-copilot/
├── backend/
│   ├── cmd/main.go              # Entry point
│   ├── pkg/
│   │   ├── models/              # Data models
│   │   ├── handlers/            # API endpoints
│   │   ├── database/            # Database setup
│   │   └── config/              # Configuration
│   └── go.mod
│
└── frontend/
    ├── src/
    │   ├── pages/               # Page components
    │   ├── services/            # API calls
    │   └── styles/              # CSS files
    ├── public/                  # Static files
    └── package.json
```

---

## 🐛 Troubleshooting

### "Port 8080 already in use"
```bash
# Find process using port 8080
lsof -i :8080

# Kill the process
kill -9 <PID>
```

### "Cannot connect to backend"
1. Ensure backend is running on port 8080
2. Check firewall settings
3. Verify no CORS issues (should be disabled in dev)

### "npm install fails"
```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules
rm -rf node_modules

# Reinstall
npm install
```

### "Go mod download fails"
```bash
# Set Go proxy
go env -w GOPROXY=https://proxy.golang.org

# Download again
go mod download
```

---

## 📚 Documentation

For detailed API documentation and architecture, see [README.md](./README.md)

---

## ✅ Features Overview

- ✅ Create/Edit/Delete students
- ✅ Add marks for multiple subjects
- ✅ View class-wise dashboard
- ✅ View student performance
- ✅ Filter and search students
- ✅ Automatic grade calculation
- ✅ Responsive design

---

## 🎓 Key Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/health` | Check backend status |
| POST | `/api/students` | Create student |
| GET | `/api/students` | Get all students |
| GET | `/api/students/:id` | Get student by ID |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |
| POST | `/api/marks` | Add marks |
| GET | `/api/marks/student/:id` | Get student marks |
| GET | `/api/dashboard/class/:class` | Get class dashboard |
| GET | `/api/dashboard/all-classes` | Get all classes dashboard |
| GET | `/api/dashboard/student/:id` | Get student performance |

---

## 💡 Tips

1. **First Time Setup**: The database will be created automatically in `backend/school.db`
2. **Development Mode**: Use `npm start` for hot-reload in frontend
3. **Testing**: Add multiple students and marks to see meaningful dashboard data
4. **Database Reset**: Delete `backend/school.db` to start fresh

---

**Ready to go!** 🚀

Start with Option 1 above and you'll have the full app running in minutes!

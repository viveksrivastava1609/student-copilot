/**
 * Main App Component
 * This is the root component that sets up routing and
 * provides the main application layout
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { healthService } from './services/api';
import StudentList from './pages/StudentList';
import StudentForm from './pages/StudentForm';
import MarksForm from './pages/MarksForm';
import Dashboard from './pages/Dashboard';
import ClassDashboard from './pages/ClassDashboard';
import StudentPerformance from './pages/StudentPerformance';
import '../styles/App.css';

/**
 * App Component - Main application container
 * Manages routing and provides navigation menu
 */
function App() {
  // serverStatus tracks whether the backend is accessible
  const [serverStatus, setServerStatus] = useState('checking');

  // Check server health on component mount
  useEffect(() => {
    // checkServerHealth verifies backend connectivity
    const checkServerHealth = async () => {
      try {
        await healthService.check();
        setServerStatus('online');
      } catch (error) {
        console.error('Server health check failed:', error);
        setServerStatus('offline');
      }
    };

    checkServerHealth();
    // Re-check every 30 seconds
    const interval = setInterval(checkServerHealth, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Router>
      <div className="App">
        {/* Navigation Header */}
        <nav className="navbar">
          <div className="navbar-container">
            <Link to="/" className="navbar-logo">
              📚 School System
            </Link>

            {/* Server Status Indicator */}
            <div className="server-status">
              <span className={`status-indicator ${serverStatus}`}></span>
              <span className="status-text">
                {serverStatus === 'online' ? 'Backend Online' : 'Backend Offline'}
              </span>
            </div>

            {/* Main Navigation Menu */}
            <ul className="nav-menu">
              <li className="nav-item">
                <Link to="/students" className="nav-links">
                  Students
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/students/new" className="nav-links">
                  Add Student
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/marks/new" className="nav-links">
                  Add Marks
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/dashboard" className="nav-links">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </nav>

        {/* Main Content Area */}
        <main className="main-content">
          <Routes>
            {/* Student Management Routes */}
            {/* GET all students and manage records */}
            <Route path="/students" element={<StudentList />} />

            {/* Create new student */}
            <Route path="/students/new" element={<StudentForm />} />

            {/* Edit existing student */}
            <Route path="/students/edit/:id" element={<StudentForm />} />

            {/* View student performance details */}
            <Route path="/students/:id/performance" element={<StudentPerformance />} />

            {/* Marks Management Routes */}
            {/* Add new marks for a student */}
            <Route path="/marks/new" element={<MarksForm />} />

            {/* Edit existing mark */}
            <Route path="/marks/edit/:id" element={<MarksForm />} />

            {/* Dashboard Routes */}
            {/* Main dashboard showing overall statistics */}
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Class-specific dashboard with aggregated results */}
            <Route path="/dashboard/class/:className" element={<ClassDashboard />} />

            {/* Default route */}
            <Route path="/" element={<Dashboard />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="footer">
          <p>&copy; 2026 School System Management. All rights reserved.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;

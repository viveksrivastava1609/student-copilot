/**
 * Dashboard Component
 * Main dashboard showing aggregated statistics for all classes
 * Displays class-wise performance and overall school metrics
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/api';
import '../styles/Dashboard.css';

/**
 * Dashboard - Component displaying overall school statistics
 * Shows performance metrics for all classes
 */
function Dashboard() {
  // classesData holds aggregated statistics for all classes
  const [classesData, setClassesData] = useState([]);

  // loading indicates if data is being fetched
  const [loading, setLoading] = useState(true);

  // error holds any error message
  const [error, setError] = useState(null);

  // fetchDashboard is called on component mount
  useEffect(() => {
    fetchDashboardData();
  }, []);

  /**
   * fetchDashboardData - Retrieves aggregated dashboard data for all classes
   */
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await dashboardService.getAllClassesDashboard();
      setClassesData(response.data.data || []);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  /**
   * getGradeColor - Returns CSS class for grade-based coloring
   * @param {string} grade - The letter grade (A, B, C, D, F)
   * @returns {string} CSS class name for color styling
   */
  const getGradeColor = (grade) => {
    // grade determines the color scheme
    switch (grade) {
      case 'A':
        return 'grade-a';
      case 'B':
        return 'grade-b';
      case 'C':
        return 'grade-c';
      case 'D':
        return 'grade-d';
      case 'F':
        return 'grade-f';
      default:
        return 'grade-default';
    }
  };

  // Show loading spinner
  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  // Calculate overall school statistics
  let totalStudents = 0;
  let totalPassedStudents = 0;
  let totalFailedStudents = 0;
  let overallAveragePercentage = 0;

  if (classesData.length > 0) {
    classesData.forEach(classResult => {
      totalStudents += classResult.total_students;
      totalPassedStudents += classResult.passed_students;
      totalFailedStudents += classResult.failed_students;
    });

    // Calculate overall average percentage
    const totalPercentage = classesData.reduce((sum, c) => sum + (c.average_percentage * c.total_students), 0);
    overallAveragePercentage = totalStudents > 0 ? (totalPercentage / totalStudents).toFixed(2) : 0;
  }

  return (
    <div className="dashboard-container">
      <header className="page-header">
        <h1>📊 School Dashboard</h1>
        <p>Overall performance statistics and class-wise results summary</p>
      </header>

      {/* Error message display */}
      {error && <div className="error-message">{error}</div>}

      {/* Overall Statistics Section */}
      <section className="stats-section">
        <h2>School Overview</h2>
        <div className="stats-grid">
          {/* Total Students Card */}
          <div className="stat-card">
            <h3>Total Students</h3>
            <p className="stat-value">{totalStudents}</p>
            <p className="stat-subtitle">Enrolled students</p>
          </div>

          {/* Class Count Card */}
          <div className="stat-card">
            <h3>Total Classes</h3>
            <p className="stat-value">{classesData.length}</p>
            <p className="stat-subtitle">Active classes</p>
          </div>

          {/* Pass Rate Card */}
          <div className="stat-card">
            <h3>Pass Rate</h3>
            <p className="stat-value">
              {totalStudents > 0 ? ((totalPassedStudents / totalStudents) * 100).toFixed(1) : 0}%
            </p>
            <p className="stat-subtitle">
              {totalPassedStudents} / {totalStudents} passed
            </p>
          </div>

          {/* Overall Average Card */}
          <div className="stat-card">
            <h3>Overall Average</h3>
            <p className="stat-value">{overallAveragePercentage}%</p>
            <p className="stat-subtitle">School average percentage</p>
          </div>
        </div>
      </section>

      {/* Class-wise Results Section */}
      <section className="results-section">
        <h2>Class-wise Results</h2>

        {classesData.length > 0 ? (
          <div className="classes-grid">
            {classesData.map(classResult => (
              <div key={classResult.class_name} className="class-card">
                {/* Class Header */}
                <div className="class-header">
                  <h3>{classResult.class_name}</h3>
                  <Link 
                    to={`/dashboard/class/${classResult.class_name}`}
                    className="btn btn-small btn-primary"
                  >
                    View Details
                  </Link>
                </div>

                {/* Class Statistics */}
                <div className="class-stats">
                  <div className="stat-row">
                    <span className="stat-label">Total Students:</span>
                    <span className="stat-value">{classResult.total_students}</span>
                  </div>

                  <div className="stat-row">
                    <span className="stat-label">Average Percentage:</span>
                    <span className="stat-value">
                      {classResult.average_percentage.toFixed(1)}%
                    </span>
                  </div>

                  <div className="stat-row">
                    <span className="stat-label">Passed / Failed:</span>
                    <span className="stat-value">
                      {classResult.passed_students} / {classResult.failed_students}
                    </span>
                  </div>

                  <div className="stat-row">
                    <span className="stat-label">Top Score:</span>
                    <span className="stat-value">{classResult.top_score.toFixed(1)}%</span>
                  </div>

                  <div className="stat-row">
                    <span className="stat-label">Lowest Score:</span>
                    <span className="stat-value">{classResult.lowest_score.toFixed(1)}%</span>
                  </div>
                </div>

                {/* Subject-wise Performance */}
                {Object.keys(classResult.subject_wise_stats).length > 0 && (
                  <div className="subject-stats">
                    <h4>Top Subjects</h4>
                    <ul>
                      {Object.entries(classResult.subject_wise_stats)
                        .sort((a, b) => b[1].average_marks - a[1].average_marks)
                        .slice(0, 3)
                        .map(([subject, stats]) => (
                          <li key={subject}>
                            <span className="subject-name">{subject}:</span>
                            <span className="subject-avg">{stats.average_marks.toFixed(1)}</span>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="no-data">
            <p>No class data available yet.</p>
            <Link to="/students/new" className="btn btn-primary">
              Start by Adding Students
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;

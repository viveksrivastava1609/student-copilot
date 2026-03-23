/**
 * ClassDashboard Component
 * Displays detailed performance statistics for a specific class
 * Shows subject-wise analysis and individual student performance
 */

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { dashboardService } from '../services/api';
import '../styles/ClassDashboard.css';

/**
 * ClassDashboard - Detailed dashboard for class-specific statistics
 * Shows comprehensive performance analysis for a single class
 */
function ClassDashboard() {
  // useParams hook to get class name from URL
  const { className } = useParams();

  // classData holds the detailed dashboard data
  const [classData, setClassData] = useState(null);

  // loading indicates if data is being fetched
  const [loading, setLoading] = useState(true);

  // error holds any error message
  const [error, setError] = useState(null);

  // Fetch dashboard data on component mount or when className changes
  useEffect(() => {
    fetchClassDashboard();
  }, [className]);

  /**
   * fetchClassDashboard - Retrieves class dashboard data
   */
  const fetchClassDashboard = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await dashboardService.getClassDashboard(className);
      setClassData(response.data);
    } catch (err) {
      console.error('Error fetching class dashboard:', err);
      setError('Failed to load class dashboard');
    } finally {
      setLoading(false);
    }
  };

  // Show loading spinner
  if (loading) {
    return <div className="loading">Loading class dashboard...</div>;
  }

  // Show error message
  if (error || !classData) {
    return <div className="error-message">{error || 'Failed to load class data'}</div>;
  }

  return (
    <div className="class-dashboard-container">
      <header className="page-header">
        <div className="header-content">
          <h1>Class {classData.class_name} Dashboard</h1>
          <p>Detailed performance analysis and subject-wise results</p>
        </div>
        <Link to="/dashboard" className="btn btn-secondary">
          ← Back to All Classes
        </Link>
      </header>

      {/* Overall Class Statistics */}
      <section className="stats-section">
        <h2>Class Overview</h2>
        <div className="stats-grid">
          {/* Total Students Card */}
          <div className="stat-card">
            <h3>Total Students</h3>
            <p className="stat-value">{classData.total_students}</p>
          </div>

          {/* Average Percentage Card */}
          <div className="stat-card">
            <h3>Average Percentage</h3>
            <p className="stat-value">{classData.average_percentage}%</p>
          </div>

          {/* Top Score Card */}
          <div className="stat-card">
            <h3>Top Score</h3>
            <p className="stat-value">{classData.top_score}%</p>
          </div>

          {/* Lowest Score Card */}
          <div className="stat-card">
            <h3>Lowest Score</h3>
            <p className="stat-value">{classData.lowest_score}%</p>
          </div>

          {/* Passed Students Card */}
          <div className="stat-card success">
            <h3>Passed</h3>
            <p className="stat-value">{classData.passed_students}</p>
          </div>

          {/* Failed Students Card */}
          <div className="stat-card danger">
            <h3>Failed</h3>
            <p className="stat-value">{classData.failed_students}</p>
          </div>
        </div>
      </section>

      {/* Subject-wise Statistics */}
      {Object.keys(classData.subject_wise_stats).length > 0 && (
        <section className="subject-stats-section">
          <h2>Subject-wise Analysis</h2>
          <div className="subjects-container">
            {Object.entries(classData.subject_wise_stats).map(([subject, stats]) => (
              <div key={subject} className="subject-card">
                {/* Subject Header */}
                <div className="subject-header">
                  <h3>{subject}</h3>
                </div>

                {/* Subject Statistics */}
                <div className="subject-details">
                  <div className="detail-row">
                    <span className="label">Average Marks:</span>
                    <span className="value">{stats.average_marks.toFixed(2)}</span>
                  </div>

                  <div className="detail-row">
                    <span className="label">Highest Marks:</span>
                    <span className="value">{stats.highest_marks.toFixed(2)}</span>
                  </div>

                  <div className="detail-row">
                    <span className="label">Lowest Marks:</span>
                    <span className="value">{stats.lowest_marks.toFixed(2)}</span>
                  </div>

                  <div className="detail-row">
                    <span className="label">Pass Percentage:</span>
                    <span className="value pass-rate">{stats.pass_percentage.toFixed(1)}%</span>
                  </div>

                  {/* Visual Bar for Pass Rate */}
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ width: `${stats.pass_percentage}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Performance Distribution */}
      <section className="performance-section">
        <h2>Performance Summary</h2>
        <div className="performance-info">
          <p>
            <strong>Total Students:</strong> {classData.total_students} | 
            <strong> Passed:</strong> {classData.passed_students} ({
              classData.total_students > 0 
                ? ((classData.passed_students / classData.total_students) * 100).toFixed(1) 
                : 0
            }%) |
            <strong> Failed:</strong> {classData.failed_students} ({
              classData.total_students > 0 
                ? ((classData.failed_students / classData.total_students) * 100).toFixed(1) 
                : 0
            }%)
          </p>
        </div>
      </section>
    </div>
  );
}

export default ClassDashboard;

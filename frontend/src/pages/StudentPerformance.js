/**
 * StudentPerformance Component
 * Displays detailed performance metrics for a specific student
 * Shows all subject marks, overall grade, and percentage
 */

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { dashboardService } from '../services/api';
import '../styles/StudentPerformance.css';

/**
 * StudentPerformance - Component showing individual student's detailed performance
 * Displays marks in all subjects and overall academic performance
 */
function StudentPerformance() {
  // useParams hook to get student ID from URL
  const { student_id } = useParams();

  // studentPerformance holds the student's detailed performance data
  const [studentPerformance, setStudentPerformance] = useState(null);

  // loading indicates if data is being fetched
  const [loading, setLoading] = useState(true);

  // error holds any error message
  const [error, setError] = useState(null);

  // Fetch student performance data on component mount
  useEffect(() => {
    fetchStudentPerformance();
  }, [student_id]);

  /**
   * fetchStudentPerformance - Retrieves student's detailed performance data
   */
  const fetchStudentPerformance = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await dashboardService.getStudentPerformance(student_id);
      setStudentPerformance(response.data);
    } catch (err) {
      console.error('Error fetching student performance:', err);
      setError('Failed to load student performance data');
    } finally {
      setLoading(false);
    }
  };

  /**
   * getGradeClass - Returns CSS class for grade-based styling
   * @param {string} grade - The letter grade
   * @returns {string} CSS class name
   */
  const getGradeClass = (grade) => {
    // grade determines the styling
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
    return <div className="loading">Loading student performance...</div>;
  }

  // Show error message
  if (error || !studentPerformance) {
    return <div className="error-message">{error || 'Failed to load student data'}</div>;
  }

  const { marks = [] } = studentPerformance;

  return (
    <div className="student-performance-container">
      {/* Header Section */}
      <header className="page-header">
        <div className="header-content">
          <h1>{studentPerformance.name}</h1>
          <p>Class {studentPerformance.class}</p>
        </div>
        <Link to="/students" className="btn btn-secondary">
          ← Back to Students
        </Link>
      </header>

      {/* Overall Performance Summary */}
      <section className="overall-summary">
        <h2>Overall Performance</h2>
        <div className="summary-grid">
          {/* Overall Grade Card */}
          <div className="summary-card">
            <h3>Overall Grade</h3>
            <div className={`grade-display ${getGradeClass(studentPerformance.overall_grade)}`}>
              {studentPerformance.overall_grade}
            </div>
          </div>

          {/* Average Percentage Card */}
          <div className="summary-card">
            <h3>Average Percentage</h3>
            <p className="percentage-value">{studentPerformance.average_percentage}%</p>
          </div>

          {/* Total Subjects Card */}
          <div className="summary-card">
            <h3>Total Subjects</h3>
            <p className="count-value">{studentPerformance.total_subjects}</p>
          </div>

          {/* Total Marks Card */}
          <div className="summary-card">
            <h3>Total Marks</h3>
            <p className="marks-value">
              {studentPerformance.total_marks} / {studentPerformance.max_marks}
            </p>
          </div>
        </div>
      </section>

      {/* Subject-wise Marks */}
      {marks.length > 0 ? (
        <section className="marks-section">
          <h2>Subject-wise Marks</h2>
          <div className="marks-container">
            {marks.map(mark => (
              <div key={mark.id} className={`mark-card ${getGradeClass(mark.grade)}`}>
                {/* Subject Header */}
                <div className="mark-header">
                  <h3>{mark.subject}</h3>
                  <span className="grade-badge">{mark.grade}</span>
                </div>

                {/* Mark Details */}
                <div className="mark-details">
                  <div className="detail-row">
                    <span className="detail-label">1st Term:</span>
                    <span className="detail-value">{mark.first_term_marks}</span>
                  </div>

                  <div className="detail-row">
                    <span className="detail-label">2nd Term:</span>
                    <span className="detail-value">{mark.second_term_marks}</span>
                  </div>

                  {mark.third_term_marks > 0 && (
                    <div className="detail-row">
                      <span className="detail-label">3rd Term:</span>
                      <span className="detail-value">{mark.third_term_marks}</span>
                    </div>
                  )}

                  <div className="detail-row total">
                    <span className="detail-label">Total:</span>
                    <span className="detail-value">{mark.total_marks} / {mark.max_marks}</span>
                  </div>

                  <div className="detail-row percentage">
                    <span className="detail-label">Percentage:</span>
                    <span className="detail-value">{mark.percentage.toFixed(2)}%</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ width: `${mark.percentage}%` }}
                    ></div>
                  </div>

                  {/* Remarks */}
                  {mark.remarks && (
                    <div className="remarks">
                      <strong>Remarks:</strong> {mark.remarks}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section className="no-marks">
          <p>No marks records available for this student.</p>
        </section>
      )}

      {/* Performance Analysis */}
      <section className="analysis-section">
        <h2>Performance Analysis</h2>
        <div className="analysis-content">
          {studentPerformance.average_percentage >= 80 && (
            <div className="analysis-item excellent">
              <h4>Excellent Performance</h4>
              <p>The student is performing exceptionally well with an average above 80%.</p>
            </div>
          )}
          {studentPerformance.average_percentage >= 60 && studentPerformance.average_percentage < 80 && (
            <div className="analysis-item good">
              <h4>Good Performance</h4>
              <p>The student is performing well. Continue to maintain consistency.</p>
            </div>
          )}
          {studentPerformance.average_percentage >= 40 && studentPerformance.average_percentage < 60 && (
            <div className="analysis-item average">
              <h4>Average Performance</h4>
              <p>The student needs to improve to achieve better results.</p>
            </div>
          )}
          {studentPerformance.average_percentage < 40 && (
            <div className="analysis-item poor">
              <h4>Needs Improvement</h4>
              <p>The student needs significant improvement. Additional support is recommended.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default StudentPerformance;

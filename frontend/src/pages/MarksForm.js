/**
 * MarksForm Component
 * Form for adding and editing student marks/scores
 * Calculates percentage and grade automatically
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { marksService, studentService } from '../services/api';
import '../styles/Form.css';

/**
 * MarksForm - Component for marks CRUD operations
 * Handles creation and editing of student marks records
 */
function MarksForm() {
  // useNavigate hook for programmatic navigation
  const navigate = useNavigate();

  // useParams hook to get mark ID from URL for edit mode
  const { id } = useParams();

  // isEdit flag indicates if we're editing an existing mark
  const isEdit = !!id;

  // students holds list of all students for selection
  const [students, setStudents] = useState([]);

  // formData holds all mark information
  const [formData, setFormData] = useState({
    student_id: '',
    subject: '',
    first_term_marks: '',
    second_term_marks: '',
    third_term_marks: '',
    max_marks: '',
    remarks: '',
  });

  // calculatedData holds computed values
  const [calculatedData, setCalculatedData] = useState({
    total_marks: 0,
    percentage: 0,
    grade: 'N/A',
  });

  // loading indicates if data is being fetched
  const [loading, setLoading] = useState(true);

  // submitting indicates if form is being submitted
  const [submitting, setSubmitting] = useState(false);

  // error holds error message if any
  const [error, setError] = useState(null);

  // Load students and mark data on component mount
  useEffect(() => {
    fetchStudents();
    if (isEdit) {
      fetchMark();
    } else {
      setLoading(false);
    }
  }, [id]);

  /**
   * fetchStudents - Retrieves list of all students
   */
  const fetchStudents = async () => {
    try {
      const response = await studentService.getAll();
      setStudents(response.data.data || []);
    } catch (err) {
      console.error('Error fetching students:', err);
      setError('Failed to load students');
    }
  };

  /**
   * fetchMark - Retrieves existing mark data for editing
   */
  const fetchMark = async () => {
    try {
      const response = await marksService.getById(id);
      const mark = response.data;

      setFormData({
        student_id: mark.student_id,
        subject: mark.subject,
        first_term_marks: mark.first_term_marks,
        second_term_marks: mark.second_term_marks,
        third_term_marks: mark.third_term_marks,
        max_marks: mark.max_marks,
        remarks: mark.remarks,
      });

      // Calculate initial values
      calculateMarks(
        mark.first_term_marks,
        mark.second_term_marks,
        mark.third_term_marks,
        mark.max_marks
      );
    } catch (err) {
      console.error('Error fetching mark:', err);
      setError('Failed to load mark data');
    } finally {
      setLoading(false);
    }
  };

  /**
   * calculateGrade - Determines letter grade from percentage
   * Grading scale: A (90+), B (80-89), C (70-79), D (60-69), F (<60)
   * @param {number} percentage - The percentage score
   * @returns {string} Letter grade
   */
  const calculateGrade = (percentage) => {
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
  };

  /**
   * calculateMarks - Calculates total marks, percentage, and grade
   * @param {number} t1 - First term marks
   * @param {number} t2 - Second term marks
   * @param {number} t3 - Third term marks
   * @param {number} max - Maximum marks possible
   */
  const calculateMarks = (t1, t2, t3, max) => {
    // Convert string inputs to numbers
    const term1 = parseFloat(t1) || 0;
    const term2 = parseFloat(t2) || 0;
    const term3 = parseFloat(t3) || 0;
    const maxMarks = parseFloat(max) || 1;

    // Calculate total marks
    const total = term1 + term2 + term3;

    // Calculate percentage
    const percentage = (total / maxMarks) * 100;

    // Determine grade
    const grade = calculateGrade(percentage);

    setCalculatedData({
      total_marks: total,
      percentage: percentage.toFixed(2),
      grade: grade,
    });
  };

  /**
   * handleInputChange - Updates form field value and recalculates if numeric
   * @param {Object} e - Event object from input field
   */
  const handleInputChange = (e) => {
    // Extract name and value from event target
    const { name, value } = e.target;

    // Update form data
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));

    // Recalculate marks if it's a numeric field
    if (['first_term_marks', 'second_term_marks', 'third_term_marks', 'max_marks'].includes(name)) {
      calculateMarks(
        name === 'first_term_marks' ? value : formData.first_term_marks,
        name === 'second_term_marks' ? value : formData.second_term_marks,
        name === 'third_term_marks' ? value : formData.third_term_marks,
        name === 'max_marks' ? value : formData.max_marks
      );
    }

    // Clear error when user starts typing
    if (error) {
      setError(null);
    }
  };

  /**
   * validateForm - Validates all required fields
   * @returns {boolean} True if form is valid, false otherwise
   */
  const validateForm = () => {
    if (!formData.student_id) {
      setError('Please select a student');
      return false;
    }
    if (!formData.subject.trim()) {
      setError('Subject is required');
      return false;
    }
    if (formData.first_term_marks === '' || parseFloat(formData.first_term_marks) < 0) {
      setError('First term marks must be a valid number');
      return false;
    }
    if (formData.second_term_marks === '' || parseFloat(formData.second_term_marks) < 0) {
      setError('Second term marks must be a valid number');
      return false;
    }
    if (!formData.max_marks || parseFloat(formData.max_marks) <= 0) {
      setError('Max marks must be a valid positive number');
      return false;
    }

    return true;
  };

  /**
   * handleSubmit - Submits the form to create or update mark
   * @param {Object} e - Event object from form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    try {
      const submitData = {
        ...formData,
        student_id: parseInt(formData.student_id),
        first_term_marks: parseFloat(formData.first_term_marks),
        second_term_marks: parseFloat(formData.second_term_marks),
        third_term_marks: parseFloat(formData.third_term_marks) || 0,
        max_marks: parseFloat(formData.max_marks),
      };

      if (isEdit) {
        await marksService.update(id, submitData);
        alert('Marks updated successfully!');
      } else {
        await marksService.create(submitData);
        alert('Marks added successfully!');
      }

      navigate('/students');
    } catch (err) {
      console.error('Error saving marks:', err);
      setError(err.response?.data?.error || 'Failed to save marks');
    } finally {
      setSubmitting(false);
    }
  };

  // Show loading state
  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="form-container">
      <header className="page-header">
        <h1>{isEdit ? 'Edit Marks' : 'Add Marks'}</h1>
        <p>{isEdit ? 'Update student marks' : 'Enter marks for student'}</p>
      </header>

      {/* Error message display */}
      {error && <div className="error-message">{error}</div>}

      {/* Marks Form */}
      <form onSubmit={handleSubmit} className="marks-form">
        {/* Student and Subject Selection */}
        <fieldset>
          <legend>Mark Information</legend>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="student_id">Student *</label>
              <select
                id="student_id"
                name="student_id"
                value={formData.student_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Select a student</option>
                {students.map(student => (
                  <option key={student.id} value={student.id}>
                    {student.first_name} {student.last_name} ({student.roll_number}) - {student.class}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="subject">Subject *</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                placeholder="e.g., Mathematics"
                required
              />
            </div>
          </div>

          {/* Marks Input Section */}
          <fieldset>
            <legend>Term Marks</legend>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="first_term_marks">First Term Marks *</label>
                <input
                  type="number"
                  id="first_term_marks"
                  name="first_term_marks"
                  value={formData.first_term_marks}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="second_term_marks">Second Term Marks *</label>
                <input
                  type="number"
                  id="second_term_marks"
                  name="second_term_marks"
                  value={formData.second_term_marks}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="third_term_marks">Third Term Marks</label>
                <input
                  type="number"
                  id="third_term_marks"
                  name="third_term_marks"
                  value={formData.third_term_marks}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
            </div>
          </fieldset>

          <div className="form-group">
            <label htmlFor="max_marks">Max Marks *</label>
            <input
              type="number"
              id="max_marks"
              name="max_marks"
              value={formData.max_marks}
              onChange={handleInputChange}
              placeholder="100"
              min="1"
              step="0.1"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="remarks">Remarks</label>
            <textarea
              id="remarks"
              name="remarks"
              value={formData.remarks}
              onChange={handleInputChange}
              placeholder="Any additional remarks..."
              rows="3"
            ></textarea>
          </div>
        </fieldset>

        {/* Calculated Results Display */}
        <fieldset className="results-display">
          <legend>Calculated Results</legend>

          <div className="results-grid">
            <div className="result-item">
              <span className="result-label">Total Marks:</span>
              <span className="result-value">{calculatedData.total_marks}</span>
            </div>
            <div className="result-item">
              <span className="result-label">Percentage:</span>
              <span className="result-value">{calculatedData.percentage}%</span>
            </div>
            <div className="result-item">
              <span className="result-label">Grade:</span>
              <span className={`result-value grade-${calculatedData.grade}`}>
                {calculatedData.grade}
              </span>
            </div>
          </div>
        </fieldset>

        {/* Action Buttons */}
        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Saving...' : (isEdit ? 'Update Marks' : 'Add Marks')}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/students')}
            disabled={submitting}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default MarksForm;

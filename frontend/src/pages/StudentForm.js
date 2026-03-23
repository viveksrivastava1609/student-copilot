/**
 * StudentForm Component
 * Form for creating new students and editing existing student records
 * Includes validation and date parsing
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { studentService } from '../services/api';
import '../styles/Form.css';

/**
 * StudentForm - Component for student CRUD operations
 * Handles both creation of new students and editing existing ones
 */
function StudentForm() {
  // useNavigate hook for programmatic navigation
  const navigate = useNavigate();

  // useParams hook to get student ID from URL for edit mode
  const { id } = useParams();

  // isEdit flag indicates if we're editing an existing student
  const isEdit = !!id;

  // formData holds all student information
  const [formData, setFormData] = useState({
    roll_number: '',
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    date_of_birth: '',
    class: '',
    section: '',
    gender: '',
    address: '',
    parent_name: '',
    parent_phone_number: '',
  });

  // loading indicates if data is being fetched
  const [loading, setLoading] = useState(isEdit);

  // submitting indicates if form is being submitted
  const [submitting, setSubmitting] = useState(false);

  // error holds error message if any
  const [error, setError] = useState(null);

  // Load student data if editing
  useEffect(() => {
    if (isEdit) {
      fetchStudent();
    }
  }, [id]);

  /**
   * fetchStudent - Retrieves existing student data for editing
   */
  const fetchStudent = async () => {
    try {
      const response = await studentService.getById(id);
      const student = response.data;

      // Format date to YYYY-MM-DD for input field
      const dob = new Date(student.date_of_birth).toISOString().split('T')[0];

      setFormData({
        roll_number: student.roll_number,
        first_name: student.first_name,
        last_name: student.last_name,
        email: student.email,
        phone_number: student.phone_number,
        date_of_birth: dob,
        class: student.class,
        section: student.section,
        gender: student.gender,
        address: student.address,
        parent_name: student.parent_name,
        parent_phone_number: student.parent_phone_number,
      });
    } catch (err) {
      console.error('Error fetching student:', err);
      setError('Failed to load student data');
    } finally {
      setLoading(false);
    }
  };

  /**
   * handleInputChange - Updates form field value
   * @param {Object} e - Event object from input field
   */
  const handleInputChange = (e) => {
    // Extract name and value from event target
    const { name, value } = e.target;

    // Update form data with new value
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));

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
    // Check required fields
    if (!formData.roll_number.trim()) {
      setError('Roll number is required');
      return false;
    }
    if (!formData.first_name.trim()) {
      setError('First name is required');
      return false;
    }
    if (!formData.last_name.trim()) {
      setError('Last name is required');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email');
      return false;
    }
    if (!formData.date_of_birth.trim()) {
      setError('Date of birth is required');
      return false;
    }
    if (!formData.class.trim()) {
      setError('Class is required');
      return false;
    }

    return true;
  };

  /**
   * handleSubmit - Submits the form to create or update student
   * @param {Object} e - Event object from form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form before submission
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit) {
        // Update existing student
        await studentService.update(id, formData);
        alert('Student updated successfully!');
      } else {
        // Create new student
        await studentService.create(formData);
        alert('Student created successfully!');
      }

      // Navigate back to student list
      navigate('/students');
    } catch (err) {
      console.error('Error saving student:', err);
      setError(err.response?.data?.error || 'Failed to save student');
    } finally {
      setSubmitting(false);
    }
  };

  // Show loading state while fetching student data
  if (loading) {
    return <div className="loading">Loading student data...</div>;
  }

  return (
    <div className="form-container">
      <header className="page-header">
        <h1>{isEdit ? 'Edit Student' : 'Add New Student'}</h1>
        <p>{isEdit ? 'Update student information' : 'Enter student details to create new record'}</p>
      </header>

      {/* Error message display */}
      {error && <div className="error-message">{error}</div>}

      {/* Student Form */}
      <form onSubmit={handleSubmit} className="student-form">
        {/* Personal Information Section */}
        <fieldset>
          <legend>Personal Information</legend>

          <div className="form-group">
            <label htmlFor="roll_number">Roll Number *</label>
            <input
              type="text"
              id="roll_number"
              name="roll_number"
              value={formData.roll_number}
              onChange={handleInputChange}
              placeholder="e.g., 001"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="first_name">First Name *</label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                value={formData.first_name}
                onChange={handleInputChange}
                placeholder="John"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="last_name">Last Name *</label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                value={formData.last_name}
                onChange={handleInputChange}
                placeholder="Doe"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="john@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone_number">Phone Number</label>
              <input
                type="tel"
                id="phone_number"
                name="phone_number"
                value={formData.phone_number}
                onChange={handleInputChange}
                placeholder="+1-234-567-8900"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="date_of_birth">Date of Birth *</label>
              <input
                type="date"
                id="date_of_birth"
                name="date_of_birth"
                value={formData.date_of_birth}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="gender">Gender</label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="address">Address</label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="Street address, city, state, zip"
              rows="3"
            ></textarea>
          </div>
        </fieldset>

        {/* Academic Information Section */}
        <fieldset>
          <legend>Academic Information</legend>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="class">Class *</label>
              <input
                type="text"
                id="class"
                name="class"
                value={formData.class}
                onChange={handleInputChange}
                placeholder="e.g., 10A"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="section">Section</label>
              <input
                type="text"
                id="section"
                name="section"
                value={formData.section}
                onChange={handleInputChange}
                placeholder="e.g., A"
              />
            </div>
          </div>
        </fieldset>

        {/* Parent/Guardian Information Section */}
        <fieldset>
          <legend>Parent/Guardian Information</legend>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="parent_name">Parent/Guardian Name</label>
              <input
                type="text"
                id="parent_name"
                name="parent_name"
                value={formData.parent_name}
                onChange={handleInputChange}
                placeholder="Parent/Guardian name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="parent_phone_number">Parent/Guardian Phone</label>
              <input
                type="tel"
                id="parent_phone_number"
                name="parent_phone_number"
                value={formData.parent_phone_number}
                onChange={handleInputChange}
                placeholder="+1-234-567-8900"
              />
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
            {submitting ? 'Saving...' : (isEdit ? 'Update Student' : 'Create Student')}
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

export default StudentForm;

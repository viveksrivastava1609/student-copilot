/**
 * StudentList Component
 * Displays a list of all students with options to edit, delete, and view details
 * Includes filtering by class and search functionality
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { studentService } from '../services/api';
import '../styles/StudentList.css';

/**
 * StudentList - Component to display and manage student records
 */
function StudentList() {
  // students holds the array of student records
  const [students, setStudents] = useState([]);

  // loading indicates if data is being fetched
  const [loading, setLoading] = useState(true);

  // error holds any error message
  const [error, setError] = useState(null);

  // searchTerm used to filter students by name or email
  const [searchTerm, setSearchTerm] = useState('');

  // classFilter used to filter students by class
  const [classFilter, setClassFilter] = useState('');

  // uniqueClasses holds unique class names for filter dropdown
  const [uniqueClasses, setUniqueClasses] = useState([]);

  // Fetch students on component mount or when classFilter changes
  useEffect(() => {
    fetchStudents();
  }, [classFilter]);

  /**
   * fetchStudents - Retrieves all students from the backend API
   * Applies class filter if selected
   */
  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError(null);

      // Call API with class filter if selected
      const response = await studentService.getAll(classFilter);
      setStudents(response.data.data || []);

      // Extract unique classes from students
      const classes = [...new Set(response.data.data.map(s => s.class))];
      setUniqueClasses(classes.sort());
    } catch (err) {
      console.error('Error fetching students:', err);
      setError('Failed to fetch students. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * deleteStudent - Removes a student record after confirmation
   * @param {number} studentId - The ID of the student to delete
   */
  const deleteStudent = async (studentId) => {
    // Confirm deletion with user
    if (!window.confirm('Are you sure you want to delete this student?')) {
      return;
    }

    try {
      await studentService.delete(studentId);
      // Remove deleted student from local state
      setStudents(students.filter(s => s.id !== studentId));
      alert('Student deleted successfully');
    } catch (err) {
      console.error('Error deleting student:', err);
      alert('Failed to delete student');
    }
  };

  /**
   * getFilteredStudents - Filters students based on search term
   * Searches in name, email, and roll number
   * @returns {Array} Filtered student list
   */
  const getFilteredStudents = () => {
    return students.filter(student => {
      const searchLower = searchTerm.toLowerCase();
      const fullName = `${student.first_name} ${student.last_name}`.toLowerCase();

      return (
        fullName.includes(searchLower) ||
        student.email.toLowerCase().includes(searchLower) ||
        student.roll_number.includes(searchLower)
      );
    });
  };

  // Show loading spinner
  if (loading) {
    return <div className="loading">Loading students...</div>;
  }

  // Filtered students list
  const filteredStudents = getFilteredStudents();

  return (
    <div className="student-list-container">
      <header className="page-header">
        <h1>Students Management</h1>
        <p>Manage all student records and information</p>
      </header>

      {/* Error message display */}
      {error && <div className="error-message">{error}</div>}

      {/* Search and Filter Section */}
      <div className="filters-section">
        {/* Search input for student name, email, or roll number */}
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name, email, or roll number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        {/* Class filter dropdown */}
        <div className="filter-box">
          <label htmlFor="class-filter">Filter by Class:</label>
          <select
            id="class-filter"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Classes</option>
            {uniqueClasses.map(cls => (
              <option key={cls} value={cls}>{cls}</option>
            ))}
          </select>
        </div>

        {/* Results count */}
        <div className="results-count">
          Showing {filteredStudents.length} of {students.length} students
        </div>
      </div>

      {/* Students Table */}
      {filteredStudents.length > 0 ? (
        <div className="table-container">
          <table className="students-table">
            <thead>
              <tr>
                <th>Roll Number</th>
                <th>Name</th>
                <th>Email</th>
                <th>Class</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map(student => (
                <tr key={student.id}>
                  <td>{student.roll_number}</td>
                  <td>{student.first_name} {student.last_name}</td>
                  <td>{student.email}</td>
                  <td>{student.class}</td>
                  <td>{student.phone_number || 'N/A'}</td>
                  <td className="actions">
                    <Link to={`/students/edit/${student.id}`} className="btn btn-edit">
                      Edit
                    </Link>
                    <Link 
                      to={`/students/${student.id}/performance`} 
                      className="btn btn-view"
                    >
                      View
                    </Link>
                    <button
                      onClick={() => deleteStudent(student.id)}
                      className="btn btn-delete"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="no-data">
          <p>No students found. {searchTerm && 'Try adjusting your search.'}</p>
          <Link to="/students/new" className="btn btn-primary">
            Add First Student
          </Link>
        </div>
      )}
    </div>
  );
}

export default StudentList;

/**
 * API Service Module
 * This module handles all HTTP requests to the backend API
 * It provides a centralized location for API calls with axios
 */

import axios from 'axios';

// BASE_URL is the base URL for all API requests
// It should match the backend server address
// In development, this is typically http://localhost:8080
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

// Create axios instance with default config
// This instance is used for all API calls
const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Student Service - Handles all student-related API calls
 * Provides CRUD operations for student records
 */
export const studentService = {
  // Create a new student record
  // @param {Object} studentData - The student information to create
  // @returns {Promise} - Response from the server
  create: (studentData) => apiClient.post('/api/students', studentData),

  // Get all students with optional filtering
  // @param {string} classFilter - Optional class name to filter by
  // @returns {Promise} - List of all students or filtered students
  getAll: (classFilter = '') => {
    if (classFilter) {
      return apiClient.get('/api/students', { params: { class: classFilter } });
    }
    return apiClient.get('/api/students');
  },

  // Get a specific student by ID
  // @param {number} studentId - The ID of the student to retrieve
  // @returns {Promise} - The student record
  getById: (studentId) => apiClient.get(`/api/students/${studentId}`),

  // Update an existing student record
  // @param {number} studentId - The ID of the student to update
  // @param {Object} studentData - The updated student information
  // @returns {Promise} - Updated student record
  update: (studentId, studentData) => apiClient.put(`/api/students/${studentId}`, studentData),

  // Delete a student record
  // @param {number} studentId - The ID of the student to delete
  // @returns {Promise} - Response from the server
  delete: (studentId) => apiClient.delete(`/api/students/${studentId}`),

  // Get all students in a specific class
  // @param {string} className - The name of the class
  // @returns {Promise} - All students in the specified class
  getByClass: (className) => apiClient.get(`/api/students/class/${className}`),
};

/**
 * Marks Service - Handles all marks/scores related API calls
 * Provides operations for managing student marks and results
 */
export const marksService = {
  // Create new marks for a student
  // @param {Object} markData - The mark information to create
  // @returns {Promise} - Created mark record
  create: (markData) => apiClient.post('/api/marks', markData),

  // Get all marks for a specific student
  // @param {number} studentId - The ID of the student
  // @returns {Promise} - All marks for the student
  getByStudentId: (studentId) => apiClient.get(`/api/marks/student/${studentId}`),

  // Get a specific mark record by ID
  // @param {number} markId - The ID of the mark record
  // @returns {Promise} - The mark record
  getById: (markId) => apiClient.get(`/api/marks/${markId}`),

  // Update an existing mark record
  // @param {number} markId - The ID of the mark to update
  // @param {Object} markData - The updated mark information
  // @returns {Promise} - Updated mark record
  update: (markId, markData) => apiClient.put(`/api/marks/${markId}`, markData),

  // Delete a mark record
  // @param {number} markId - The ID of the mark to delete
  // @returns {Promise} - Response from the server
  delete: (markId) => apiClient.delete(`/api/marks/${markId}`),
};

/**
 * Dashboard Service - Handles all dashboard and analytics API calls
 * Provides aggregated statistics and performance summaries
 */
export const dashboardService = {
  // Get dashboard summary for a specific class
  // Shows class-wise performance statistics and aggregated results
  // @param {string} className - The name of the class
  // @returns {Promise} - Class dashboard with statistics
  getClassDashboard: (className) => apiClient.get(`/api/dashboard/class/${className}`),

  // Get dashboard summary for all classes
  // Shows performance statistics for each class in the school
  // @returns {Promise} - Dashboard data for all classes
  getAllClassesDashboard: () => apiClient.get('/api/dashboard/all-classes'),

  // Get detailed performance summary for a specific student
  // @param {number} studentId - The ID of the student
  // @returns {Promise} - Student's detailed performance data
  getStudentPerformance: (studentId) => apiClient.get(`/api/dashboard/student/${studentId}`),
};

/**
 * Health Service - Handles server health check
 * Used to verify server connectivity
 */
export const healthService = {
  // Check if the server is running and accessible
  // @returns {Promise} - Server status response
  check: () => apiClient.get('/api/health'),
};

export default apiClient;

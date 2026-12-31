import axios from 'axios';

// Shared Axios instance pointing to our Express REST API
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

/**
 * Extracts a clear, user-friendly error message from an Axios error.
 */
export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the backend server is running.';
  }
  if (!error.response) {
    return 'Cannot reach the server. Make sure the backend API is running on port 5000.';
  }
  return fallback;
};

/**
 * Fetch tasks with optional search, subject, status, priority, overdue, and sort filters.
 */
export const fetchTasks = async (filters = {}) => {
  const params = {};

  if (filters.search?.trim()) params.search = filters.search.trim();
  if (filters.subject && filters.subject !== 'All') params.subject = filters.subject;
  if (filters.status && filters.status !== 'All') params.status = filters.status;
  if (filters.priority && filters.priority !== 'All') params.priority = filters.priority;
  if (filters.overdue) params.overdue = 'true';
  if (filters.sort) params.sort = filters.sort;

  const response = await apiClient.get('/tasks', { params });
  return response.data;
};

/**
 * Fetch a single task by MongoDB ID.
 */
export const fetchTaskById = async (id) => {
  const response = await apiClient.get(`/tasks/${id}`);
  return response.data;
};

/**
 * Fetch dashboard statistics computed from MongoDB.
 */
export const fetchTaskStats = async () => {
  const response = await apiClient.get('/tasks/stats');
  return response.data;
};

/**
 * Create a new task in MongoDB.
 */
export const createTask = async (taskData) => {
  const response = await apiClient.post('/tasks', taskData);
  return response.data;
};

/**
 * Update an existing task (or update just its status).
 */
export const updateTask = async (id, updates) => {
  const response = await apiClient.put(`/tasks/${id}`, updates);
  return response.data;
};

/**
 * Delete a task by MongoDB ID.
 */
export const deleteTask = async (id) => {
  const response = await apiClient.delete(`/tasks/${id}`);
  return response.data;
};

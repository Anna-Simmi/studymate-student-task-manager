const mongoose = require('mongoose');
const { PRIORITY_VALUES, STATUS_VALUES } = require('../models/Task');

/**
 * Returns the start of the current day (00:00:00.000 UTC).
 * A task is considered overdue when dueDate is strictly before today's start
 * and its status is not "Completed".
 */
const getStartOfTodayUTC = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

/**
 * Escapes special regular expression characters so user search input
 * is matched literally and safely inside MongoDB $regex queries.
 */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Checks whether a string is a valid MongoDB ObjectId.
 */
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * Parses a date string or Date object. Returns a valid Date or null.
 * For YYYY-MM-DD inputs, stores midnight UTC to prevent timezone drift.
 */
const parseDueDate = (value) => {
  if (!value) return null;

  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    const parsed = new Date(`${value.trim()}T00:00:00.000Z`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/**
 * Validates and sanitizes the request body for creating or updating a task.
 * When isUpdate is true, only fields present in the payload are validated,
 * allowing both full edits and quick status-only updates via PUT /api/tasks/:id.
 */
const validateTaskPayload = (body, { isUpdate = false } = {}) => {
  const errors = [];
  const data = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      isValid: false,
      errors: ['Request body must be a valid JSON object'],
      data: {},
    };
  }

  // Title
  if (!isUpdate || Object.prototype.hasOwnProperty.call(body, 'title')) {
    if (typeof body.title !== 'string' || body.title.trim().length === 0) {
      errors.push('Task title is required');
    } else if (body.title.trim().length > 120) {
      errors.push('Task title cannot exceed 120 characters');
    } else {
      data.title = body.title.trim();
    }
  }

  // Subject
  if (!isUpdate || Object.prototype.hasOwnProperty.call(body, 'subject')) {
    if (typeof body.subject !== 'string' || body.subject.trim().length === 0) {
      errors.push('Subject is required');
    } else if (body.subject.trim().length > 80) {
      errors.push('Subject cannot exceed 80 characters');
    } else {
      data.subject = body.subject.trim();
    }
  }

  // Description (optional)
  if (Object.prototype.hasOwnProperty.call(body, 'description')) {
    if (body.description === null || body.description === undefined) {
      data.description = '';
    } else if (typeof body.description !== 'string') {
      errors.push('Description must be text');
    } else if (body.description.trim().length > 1000) {
      errors.push('Description cannot exceed 1000 characters');
    } else {
      data.description = body.description.trim();
    }
  } else if (!isUpdate) {
    data.description = '';
  }

  // Due Date
  if (!isUpdate || Object.prototype.hasOwnProperty.call(body, 'dueDate')) {
    const parsedDate = parseDueDate(body.dueDate);
    if (!parsedDate) {
      errors.push('A valid due date is required');
    } else {
      data.dueDate = parsedDate;
    }
  }

  // Priority
  if (Object.prototype.hasOwnProperty.call(body, 'priority')) {
    if (!PRIORITY_VALUES.includes(body.priority)) {
      errors.push(`Priority must be one of: ${PRIORITY_VALUES.join(', ')}`);
    } else {
      data.priority = body.priority;
    }
  } else if (!isUpdate) {
    data.priority = 'Medium';
  }

  // Status
  if (Object.prototype.hasOwnProperty.call(body, 'status')) {
    if (!STATUS_VALUES.includes(body.status)) {
      errors.push(`Status must be one of: ${STATUS_VALUES.join(', ')}`);
    } else {
      data.status = body.status;
    }
  } else if (!isUpdate) {
    data.status = 'Pending';
  }

  if (isUpdate && Object.keys(data).length === 0 && errors.length === 0) {
    errors.push('Please provide at least one valid field to update');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data,
  };
};

module.exports = {
  getStartOfTodayUTC,
  escapeRegex,
  isValidObjectId,
  parseDueDate,
  validateTaskPayload,
};

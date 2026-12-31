const mongoose = require('mongoose');

const PRIORITY_VALUES = ['Low', 'Medium', 'High'];
const STATUS_VALUES = ['Pending', 'In Progress', 'Completed'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [120, 'Task title cannot exceed 120 characters'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [80, 'Subject cannot exceed 80 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITY_VALUES,
        message: 'Priority must be one of: Low, Medium, High',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      enum: {
        values: STATUS_VALUES,
        message: 'Status must be one of: Pending, In Progress, Completed',
      },
      default: 'Pending',
    },
  },
  {
    // Automatically manages createdAt and updatedAt fields
    timestamps: true,
  }
);

// Helpful indexes for common queries (status, priority, subject, and dueDate sorting)
taskSchema.index({ status: 1, dueDate: 1 });
taskSchema.index({ subject: 1 });

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
module.exports.PRIORITY_VALUES = PRIORITY_VALUES;
module.exports.STATUS_VALUES = STATUS_VALUES;

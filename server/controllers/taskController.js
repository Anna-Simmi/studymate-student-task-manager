const Task = require('../models/Task');
const { PRIORITY_VALUES, STATUS_VALUES } = require('../models/Task');
const ApiError = require('../utils/apiError');
const {
  getStartOfTodayUTC,
  escapeRegex,
  isValidObjectId,
  validateTaskPayload,
} = require('../utils/taskValidation');

/**
 * Adds a computed isOverdue boolean flag to a task object so the frontend
 * and API consumers share the exact same overdue logic.
 */
const serializeTask = (taskDoc) => {
  const task = taskDoc.toObject ? taskDoc.toObject() : taskDoc;
  const startOfToday = getStartOfTodayUTC();
  const isOverdue =
    task.status !== 'Completed' && new Date(task.dueDate).getTime() < startOfToday.getTime();

  return {
    ...task,
    isOverdue,
  };
};

/**
 * @desc    Retrieve all tasks with optional search, filter, and sort parameters
 * @route   GET /api/tasks
 */
const getTasks = async (req, res, next) => {
  try {
    const { search, subject, status, priority, overdue, sort } = req.query;
    const filter = {};

    // Search tasks by title (case-insensitive, regex-escaped)
    if (search && typeof search === 'string' && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    // Filter by exact subject (case-insensitive)
    if (subject && typeof subject === 'string' && subject.trim() && subject !== 'All') {
      filter.subject = { $regex: `^${escapeRegex(subject.trim())}$`, $options: 'i' };
    }

    // Filter by status
    if (status && status !== 'All') {
      if (!STATUS_VALUES.includes(status)) {
        throw new ApiError(400, `Invalid status filter. Must be one of: ${STATUS_VALUES.join(', ')}`);
      }
      filter.status = status;
    }

    // Filter by priority
    if (priority && priority !== 'All') {
      if (!PRIORITY_VALUES.includes(priority)) {
        throw new ApiError(400, `Invalid priority filter. Must be one of: ${PRIORITY_VALUES.join(', ')}`);
      }
      filter.priority = priority;
    }

    // Filter by overdue status (only incomplete tasks with dueDate before today)
    if (overdue === 'true') {
      filter.dueDate = { $lt: getStartOfTodayUTC() };
      // Respect an explicit status filter if provided; otherwise exclude Completed tasks
      if (filter.status === 'Completed') {
        filter.status = '__none__';
      } else if (!filter.status) {
        filter.status = { $ne: 'Completed' };
      }
    }

    // Sort options
    let sortOption = { dueDate: 1, createdAt: -1 };
    if (sort === 'dueDateDesc') {
      sortOption = { dueDate: -1, createdAt: -1 };
    } else if (sort === 'newest') {
      sortOption = { createdAt: -1 };
    } else if (sort === 'oldest') {
      sortOption = { createdAt: 1 };
    } else if (sort === 'title') {
      sortOption = { title: 1 };
    }

    // Handle the impossible combination overdue=true&status=Completed cleanly
    const tasks =
      filter.status === '__none__'
        ? []
        : await Task.find(filter).sort(sortOption);

    const subjects = await Task.distinct('subject');
    subjects.sort((a, b) => a.localeCompare(b));

    res.status(200).json({
      success: true,
      count: tasks.length,
      subjects,
      data: tasks.map(serializeTask),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve dashboard statistics computed directly from MongoDB
 * @route   GET /api/tasks/stats
 */
const getTaskStats = async (req, res, next) => {
  try {
    const startOfToday = getStartOfTodayUTC();

    const [
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      overdueTasks,
      subjects,
      subjectAggregation,
      upcomingTasks,
    ] = await Promise.all([
      Task.countDocuments({}),
      Task.countDocuments({ status: 'Pending' }),
      Task.countDocuments({ status: 'In Progress' }),
      Task.countDocuments({ status: 'Completed' }),
      Task.countDocuments({
        status: { $ne: 'Completed' },
        dueDate: { $lt: startOfToday },
      }),
      Task.distinct('subject'),
      Task.aggregate([
        {
          $group: {
            _id: '$subject',
            total: { $sum: 1 },
            completed: {
              $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
            },
          },
        },
        { $sort: { total: -1, _id: 1 } },
      ]),
      Task.find({ status: { $ne: 'Completed' } })
        .sort({ dueDate: 1 })
        .limit(5),
    ]);

    const completionRate =
      totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    subjects.sort((a, b) => a.localeCompare(b));

    res.status(200).json({
      success: true,
      data: {
        totalTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks,
        overdueTasks,
        completionRate,
        subjects,
        subjectBreakdown: subjectAggregation.map((item) => ({
          subject: item._id,
          total: item.total,
          completed: item.completed,
        })),
        upcomingTasks: upcomingTasks.map(serializeTask),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve a single task by ID
 * @route   GET /api/tasks/:id
 */
const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      throw new ApiError(400, `Invalid task ID format: ${id}`);
    }

    const task = await Task.findById(id);

    if (!task) {
      throw new ApiError(404, 'Task not found');
    }

    res.status(200).json({
      success: true,
      data: serializeTask(task),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new task
 * @route   POST /api/tasks
 */
const createTask = async (req, res, next) => {
  try {
    const { isValid, errors, data } = validateTaskPayload(req.body, { isUpdate: false });

    if (!isValid) {
      throw new ApiError(400, errors.join('. '));
    }

    const task = await Task.create(data);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: serializeTask(task),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing task (supports full edits and status-only updates)
 * @route   PUT /api/tasks/:id
 */
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      throw new ApiError(400, `Invalid task ID format: ${id}`);
    }

    const { isValid, errors, data } = validateTaskPayload(req.body, { isUpdate: true });

    if (!isValid) {
      throw new ApiError(400, errors.join('. '));
    }

    const updatedTask = await Task.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!updatedTask) {
      throw new ApiError(404, 'Task not found');
    }

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: serializeTask(updatedTask),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a task by ID
 * @route   DELETE /api/tasks/:id
 */
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      throw new ApiError(400, `Invalid task ID format: ${id}`);
    }

    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      throw new ApiError(404, 'Task not found');
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: { id: deletedTask._id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskStats,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};

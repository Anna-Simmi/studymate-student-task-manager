import { Calendar, Edit3, Trash2 } from 'lucide-react';
import { formatDate, getDueLabel } from '../utils/dateUtils';

const PRIORITY_CLASS = {
  Low: 'badge-priority-low',
  Medium: 'badge-priority-medium',
  High: 'badge-priority-high',
};

const STATUS_CLASS = {
  Pending: 'pending',
  'In Progress': 'in-progress',
  Completed: 'completed',
};

const TaskCard = ({ task, onEdit, onDelete, onStatusChange, isUpdatingStatus = false }) => {
  const isCompleted = task.status === 'Completed';
  const dueLabel = getDueLabel(task.dueDate, task.status);
  const statusClass = STATUS_CLASS[task.status] || 'pending';
  const priorityClass = PRIORITY_CLASS[task.priority] || 'badge-priority-medium';

  return (
    <article className={`task-card ${isCompleted ? 'is-completed' : ''}`}>
      <div className="task-main">
        <div className="task-header-row">
          <h3 className="task-title">{task.title}</h3>
          <span className="badge badge-subject">{task.subject}</span>
          <span className={`badge ${priorityClass}`}>{task.priority} Priority</span>
          {task.isOverdue && <span className="badge badge-overdue">Overdue</span>}
        </div>

        <p className={`task-description ${task.description ? '' : 'empty'}`}>
          {task.description || 'No description provided.'}
        </p>

        <div className="task-meta-row">
          <span className={`meta-item ${task.isOverdue ? 'overdue-text' : ''}`}>
            <Calendar size={14} aria-hidden="true" />
            <span>Due {formatDate(task.dueDate)}</span>
            {dueLabel && <span>({dueLabel})</span>}
          </span>
        </div>
      </div>

      <div className="task-controls">
        <select
          id={`status-select-${task._id}`}
          className={`status-select ${statusClass}`}
          value={task.status}
          disabled={isUpdatingStatus}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
          aria-label={`Change status for ${task.title}`}
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <div className="task-action-buttons">
          <button
            id={`edit-task-${task._id}`}
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
          >
            <Edit3 size={15} />
            <span>Edit</span>
          </button>
          <button
            id={`delete-task-${task._id}`}
            type="button"
            className="btn btn-ghost-danger btn-sm"
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
          >
            <Trash2 size={15} />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </article>
  );
};

export default TaskCard;
